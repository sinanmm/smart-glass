import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { create, listAll, listPage, logError, pb, PbError, remove, update } from "./pb";

const PROD = process.env.NODE_ENV === "production";
// The __Host- prefix makes browsers reject the cookie unless it is Secure, Path=/ and host-only.
const COOKIE = PROD ? "__Host-sg_admin" : "sg_admin";
const HOUR = 3_600_000;
const SESSION_MS = 12 * HOUR;
const IDLE_MS = 2 * HOUR;
const TOUCH_MS = 5 * 60_000;
const WINDOW_MS = 15 * 60_000;
const LIMITS = { pair: 5, ip: 20, login: 30 };

export interface Admin {
  id: string;
  /** PocketBase token of the signed-in admin. Collection rules decide what it may do. Never send it to the browser. */
  token: string;
}

interface SessionRow {
  id: string;
  user: string;
  secret: string;
  expires_at: string;
  last_seen: string;
}

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest();

/*
 * The browser holds only a random key. PocketBase stores a hash of it plus the PocketBase token encrypted with it,
 * so neither the cookie nor the stored row is enough to act as the admin on its own.
 */
const lookupHeader = (key: string) => ({ "X-SG-Session": sha256(`id:${key}`).toString("hex") });

function seal(key: string, token: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", sha256(`enc:${key}`), iv);
  const body = Buffer.concat([c.update(token, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}

function unseal(key: string, secret: string) {
  const raw = Buffer.from(secret, "base64url");
  const d = crypto.createDecipheriv("aes-256-gcm", sha256(`enc:${key}`), raw.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8");
}

// Attempts are counted per server process. PocketBase's own rate limits cover direct calls to its API.
const attempts = new Map<string, number[]>();

function overLimit(key: string, max: number) {
  const since = Date.now() - WINDOW_MS;
  if (attempts.size > 5000) for (const [k, t] of attempts) if (t[t.length - 1] < since) attempts.delete(k);
  const recent = (attempts.get(key) ?? []).filter((t) => t > since).slice(-max);
  recent.push(Date.now());
  attempts.set(key, recent);
  return recent.length > max;
}

async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

export async function audit(admin: Admin, action: string, target = "") {
  await create("sg_audit", admin.token, { user_id: admin.id, action, target: target.slice(0, 160) }).catch((e) => logError("audit", e));
}

const cookieOptions = { httpOnly: true, secure: PROD, sameSite: "strict", path: "/" } as const;

async function startSession(admin: Admin) {
  const key = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  await create("sg_sessions", admin.token, {
    token_hash: lookupHeader(key)["X-SG-Session"],
    user: admin.id,
    secret: seal(key, admin.token),
    expires_at: new Date(now + SESSION_MS).toISOString(),
    last_seen: new Date(now).toISOString(),
  });
  (await cookies()).set(COOKIE, key, { ...cookieOptions, maxAge: SESSION_MS / 1000 });
}

/** Lets PocketBase check the password. Returns null for wrong details, or for a user who is not an admin. */
async function authenticate(identity: string, password: string): Promise<Admin | "limited" | null> {
  let auth;
  try {
    auth = await pb<{ token: string; record: { id: string } }>("collections/users/auth-with-password", {
      method: "POST",
      body: { identity, password },
    });
  } catch (e) {
    if (e instanceof PbError && e.status === 429) return "limited";
    if (e instanceof PbError && [400, 401, 403].includes(e.status)) return null;
    throw e;
  }
  const admin = { id: auth.record.id, token: auth.token };
  return (await isAdmin(admin.token)) ? admin : null;
}

/** The sg_admins rules return a row only for a valid token whose user is listed there. */
const isAdmin = async (token: string) => (await listPage("sg_admins", { perPage: 1, fields: "id" }, { token })).items.length === 1;

export async function login(identity: string, password: string): Promise<"ok" | "invalid" | "limited"> {
  const ip = await clientIp();
  const who = identity.trim().toLowerCase();
  // Every bucket counts every attempt. The last one holds even if the IP header is spoofed.
  const blocked = [
    overLimit(`pair:${ip}:${who}`, LIMITS.pair),
    overLimit(`ip:${ip}`, LIMITS.ip),
    overLimit(`login:${who}`, LIMITS.login),
  ];
  if (blocked.includes(true)) return "limited";

  const admin = await authenticate(identity.trim(), password);
  if (admin === "limited") return "limited";
  if (!admin) {
    console.warn("[login] failed attempt");
    return "invalid";
  }
  attempts.delete(`pair:${ip}:${who}`);
  await startSession(admin);
  await audit(admin, "login");
  const old = await listAll<SessionRow>("sg_sessions", { filter: "expires_at < @now", fields: "id" }, { token: admin.token });
  await Promise.all(old.map((s) => remove("sg_sessions", s.id, { token: admin.token }).catch(() => {})));
  return "ok";
}

async function currentSession() {
  const key = (await cookies()).get(COOKIE)?.value;
  if (!key || !/^[\w-]{43}$/.test(key)) return null;
  const headers = lookupHeader(key);
  // The hash is repeated in the address so that no cache on the way could mix up two sessions.
  const filter = `token_hash = '${headers["X-SG-Session"]}'`;
  const { items } = await listPage<SessionRow>("sg_sessions", { filter, perPage: 1 }, { headers });
  return items[0] ? { key, headers, row: items[0] } : null;
}

export async function getAdmin(): Promise<Admin | null> {
  await connection(); // sessions are checked per request, never while prerendering
  const session = await currentSession();
  if (!session) return null;
  const { key, headers, row } = session;
  const idle = Date.now() - new Date(row.last_seen).getTime();
  if (idle > IDLE_MS || new Date(row.expires_at).getTime() < Date.now()) return null;
  const admin = { id: row.user, token: unseal(key, row.secret) };
  // Fails once the password was changed, the account removed or the admin right withdrawn.
  if (!(await isAdmin(admin.token))) return null;
  if (idle > TOUCH_MS) {
    await pb(`collections/sg_sessions/records/${row.id}`, { method: "PATCH", headers, body: { last_seen: new Date().toISOString() } });
  }
  return admin;
}

/** Every admin page, action and endpoint goes through this check. */
export async function requireAdmin(): Promise<Admin> {
  return (await getAdmin()) ?? redirect("/admin/login");
}

export async function logout() {
  const session = await currentSession();
  if (session) await remove("sg_sessions", session.row.id, { headers: session.headers });
  (await cookies()).set(COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

export async function changePassword(admin: Admin, current: string, next: string): Promise<"ok" | "invalid" | "limited"> {
  if (overLimit(`change:${admin.id}`, LIMITS.pair)) return "limited";
  const { email } = await pb<{ email: string }>(`collections/users/records/${admin.id}`, { token: admin.token });
  try {
    // PocketBase checks the old password, hashes the new one and revokes every token issued before.
    await update("users", admin.id, admin.token, { oldPassword: current, password: next, passwordConfirm: next });
  } catch (e) {
    if (e instanceof PbError && "oldPassword" in e.fields) return "invalid";
    throw e;
  }
  attempts.delete(`change:${admin.id}`);
  const renewed = await authenticate(email, next);
  if (!renewed || renewed === "limited") return "ok"; // changed; the caller's redirect leads to the login page
  const old = await listAll<SessionRow>("sg_sessions", { fields: "id" }, { token: renewed.token });
  await Promise.all(old.map((s) => remove("sg_sessions", s.id, { token: renewed.token })));
  await startSession(renewed);
  await audit(renewed, "password.changed");
  return "ok";
}
