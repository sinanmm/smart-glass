import "server-only";
import crypto from "node:crypto";
import { argon2id, argon2Verify, bcryptVerify } from "hash-wasm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { exec, query, transaction } from "./db";

const PROD = process.env.NODE_ENV === "production";
// The __Host- prefix makes browsers reject the cookie unless it is Secure, Path=/ and host-only.
const COOKIE = PROD ? "__Host-sg_admin" : "sg_admin";
const SESSION_HOURS = 12;
const IDLE_MINUTES = 120;
const WINDOW_MINUTES = 15;
const LIMITS = { pair: 5, ip: 20, login: 30 };

interface AdminSource {
  table: string;
  id: string;
  login: string;
  password: string;
  role: string | null;
}

export interface Admin {
  id: string;
  mustChangePassword: boolean;
}

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

/** Table and column names recorded by scripts/admin-setup.mjs; re-validated before use as identifiers. */
async function adminSource(): Promise<Record<"table" | "id" | "login" | "password", string> & { role: string | null }> {
  const [row] = await query<{ v: string }>("SELECT v FROM sg_settings WHERE k = 'admin_source'");
  if (!row) throw new Error("Admin login has not been set up");
  const s = JSON.parse(row.v) as AdminSource;
  const q = (name: string) => {
    if (!/^[A-Za-z0-9_]+$/.test(name)) throw new Error("Invalid admin source");
    return `\`${name}\``;
  };
  return { table: q(s.table), id: q(s.id), login: q(s.login), password: q(s.password), role: s.role ? q(s.role) : null };
}

const ROLE_OK = /^(1|true|admin|administrator|super_?admin|owner)$/i;

async function findAdmin(by: "login" | "id", value: string) {
  const s = await adminSource();
  const rows = await query<{ id: string | number; pw: string | null; role?: unknown }>(
    `SELECT ${s.id} AS id, ${s.password} AS pw${s.role ? `, ${s.role} AS role` : ""} FROM ${s.table} WHERE ${s[by]} = ? LIMIT 2`,
    [value]
  );
  if (rows.length !== 1 || (s.role && !ROLE_OK.test(String(rows[0].role)))) return null;
  return { id: String(rows[0].id), hash: String(rows[0].pw ?? "") };
}

export const hashPassword = (password: string) =>
  argon2id({
    password,
    salt: crypto.randomBytes(16),
    parallelism: 1,
    iterations: 2,
    memorySize: 19456,
    hashLength: 32,
    outputType: "encoded",
  });

let dummyHash: Promise<string> | undefined;

/** Only ever compares against a real hash. A stored plaintext value can never log in. */
async function verifyPassword(password: string, hash: string | undefined): Promise<boolean> {
  if (hash?.startsWith("$argon2")) return argon2Verify({ password, hash });
  if (hash && /^\$2[abxy]\$\d\d\$.{53}$/.test(hash)) return bcryptVerify({ password, hash });
  // Unknown account: spend the same effort so timing does not reveal which logins exist.
  dummyHash ??= hashPassword(crypto.randomUUID());
  await argon2Verify({ password, hash: await dummyHash });
  return false;
}

async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

export async function audit(adminId: string | null, action: string, target = "") {
  await exec("INSERT INTO sg_audit_log (admin_id, action, target, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP())", [
    adminId,
    action,
    target.slice(0, 160),
  ]);
}

async function startSession(adminId: string) {
  const token = crypto.randomBytes(32).toString("base64url");
  await exec(
    `INSERT INTO sg_sessions (token_hash, admin_id, created_at, last_seen_at, expires_at)
     VALUES (?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP(), UTC_TIMESTAMP() + INTERVAL ${SESSION_HOURS} HOUR)`,
    [sha256(token), adminId]
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: PROD,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function login(identity: string, password: string): Promise<"ok" | "invalid" | "limited"> {
  const ip = await clientIp();
  const who = identity.trim().toLowerCase();
  const buckets = [
    { key: sha256(`pair:${ip}:${who}`), max: LIMITS.pair },
    { key: sha256(`ip:${ip}`), max: LIMITS.ip },
    { key: sha256(`login:${who}`), max: LIMITS.login }, // holds even if the IP header is spoofed
  ];
  await exec(`DELETE FROM sg_login_attempts WHERE created_at < UTC_TIMESTAMP() - INTERVAL ${WINDOW_MINUTES} MINUTE`);
  await exec("DELETE FROM sg_sessions WHERE expires_at < UTC_TIMESTAMP()");
  // Record first, then count, so parallel requests cannot slip past the limit.
  await exec(
    "INSERT INTO sg_login_attempts (bucket, created_at) VALUES (?, UTC_TIMESTAMP()), (?, UTC_TIMESTAMP()), (?, UTC_TIMESTAMP())",
    buckets.map((b) => b.key)
  );
  const counts = await query<{ bucket: string; n: number }>(
    "SELECT bucket, COUNT(*) AS n FROM sg_login_attempts WHERE bucket IN (?, ?, ?) GROUP BY bucket",
    buckets.map((b) => b.key)
  );
  if (buckets.some((b) => Number(counts.find((c) => c.bucket === b.key)?.n ?? 0) > b.max)) return "limited";

  const admin = await findAdmin("login", identity.trim());
  if (!(await verifyPassword(password, admin?.hash)) || !admin) {
    await audit(null, "login.failed");
    return "invalid";
  }
  await exec("DELETE FROM sg_login_attempts WHERE bucket = ?", [buckets[0].key]);
  await startSession(admin.id);
  await audit(admin.id, "login");
  return "ok";
}

export async function getAdmin(): Promise<Admin | null> {
  await connection(); // sessions are checked per request, never while prerendering
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const hash = sha256(token);
  const [row] = await query<{ admin_id: string; must_change: number | null; stale: number }>(
    `SELECT s.admin_id, a.must_change_password AS must_change, s.last_seen_at < UTC_TIMESTAMP() - INTERVAL 5 MINUTE AS stale
     FROM sg_sessions s LEFT JOIN sg_admin_state a ON a.admin_id = s.admin_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND s.last_seen_at > UTC_TIMESTAMP() - INTERVAL ${IDLE_MINUTES} MINUTE`,
    [hash]
  );
  if (!row || !(await findAdmin("id", row.admin_id))) return null; // account removed or demoted
  if (Number(row.stale)) await exec("UPDATE sg_sessions SET last_seen_at = UTC_TIMESTAMP() WHERE token_hash = ?", [hash]);
  return { id: row.admin_id, mustChangePassword: Number(row.must_change) === 1 };
}

/** Every admin page, action and endpoint goes through this check. */
export async function requireAdmin(opts: { allowPendingPassword?: boolean } = {}): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (admin.mustChangePassword && !opts.allowPendingPassword) redirect("/admin/password");
  return admin;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await exec("DELETE FROM sg_sessions WHERE token_hash = ?", [sha256(token)]);
  jar.set(COOKIE, "", { httpOnly: true, secure: PROD, sameSite: "strict", path: "/", maxAge: 0 });
}

export async function changePassword(admin: Admin, current: string, next: string): Promise<"ok" | "invalid" | "limited"> {
  const bucket = sha256(`change:${admin.id}`);
  await exec("INSERT INTO sg_login_attempts (bucket, created_at) VALUES (?, UTC_TIMESTAMP())", [bucket]);
  const [{ n }] = await query<{ n: number }>(
    `SELECT COUNT(*) AS n FROM sg_login_attempts WHERE bucket = ? AND created_at > UTC_TIMESTAMP() - INTERVAL ${WINDOW_MINUTES} MINUTE`,
    [bucket]
  );
  if (Number(n) > LIMITS.pair) return "limited";
  const row = await findAdmin("id", admin.id);
  if (!(await verifyPassword(current, row?.hash))) return "invalid";
  const s = await adminSource();
  const hash = await hashPassword(next);
  await transaction(async (run) => {
    await run(`UPDATE ${s.table} SET ${s.password} = ? WHERE ${s.id} = ?`, [hash, admin.id]);
    await run(
      `INSERT INTO sg_admin_state (admin_id, must_change_password, password_changed_at) VALUES (?, 0, UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE must_change_password = 0, password_changed_at = VALUES(password_changed_at)`,
      [admin.id]
    );
    await run("DELETE FROM sg_sessions WHERE admin_id = ?", [admin.id]); // signs out every device
    await run("DELETE FROM sg_login_attempts WHERE bucket = ?", [bucket]);
  });
  await startSession(admin.id);
  await audit(admin.id, "password.changed");
  return "ok";
}
