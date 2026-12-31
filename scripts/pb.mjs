/*
 * Shared by the scripts below. They talk to PocketBase over HTTP, so they run from any computer with this repository.
 *   DTABASE_URL             PocketBase address, the same value as in Hostinger hPanel
 *   PB_SUPERUSER_EMAIL, PB_SUPERUSER_PASSWORD   or   PB_SUPERUSER_TOKEN
 * Superuser details are only for these scripts. Never add them to hPanel or a file: the website does not need them.
 */
export const apply = process.argv.includes("--apply");
export const flag = (name) => process.argv.includes(`--${name}`);
export const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

/** Must match src/server/pb.ts. */
function pbUrl() {
  const raw = process.env.DTABASE_URL?.trim() ?? "";
  if (!raw) throw new Error("DTABASE_URL is not set.");
  if (!URL.canParse(raw) || !/^https?:$/.test(new URL(raw).protocol)) throw new Error("DTABASE_URL must be the PocketBase http(s) address.");
  const { origin, pathname, protocol, hostname } = new URL(raw);
  if (protocol === "http:" && !["127.0.0.1", "localhost", "[::1]"].includes(hostname))
    throw new Error("Refusing to send superuser details over plain http. Use the https address.");
  return origin + pathname.replace(/\/(_|api)(\/.*)?$/, "").replace(/\/+$/, "");
}

let token = "";

export async function api(path, { method = "GET", body, raw = false, timeout = 120_000 } = {}) {
  const form = body instanceof FormData;
  const res = await fetch(`${pbUrl()}/api/${path}`, {
    method,
    signal: AbortSignal.timeout(timeout),
    headers: { ...(token && { Authorization: token }), ...(body && !form && { "Content-Type": "application/json" }) },
    body: form ? body : body && JSON.stringify(body),
  });
  if (raw && res.ok) return res;
  if (res.status === 204) return undefined;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    const detail = Object.entries(data?.data ?? {}).map(([k, v]) => `${k}: ${v?.message ?? JSON.stringify(v)}`).join("; ");
    const error = new Error(`${method} ${path.split("?")[0]}: HTTP ${res.status} ${data?.message ?? "not a PocketBase response"} ${detail}`.trim());
    throw Object.assign(error, { status: res.status });
  }
  return data;
}

export async function connect() {
  const { PB_SUPERUSER_TOKEN, PB_SUPERUSER_EMAIL, PB_SUPERUSER_PASSWORD } = process.env;
  await api("health");
  if (PB_SUPERUSER_TOKEN) token = PB_SUPERUSER_TOKEN.trim();
  else if (PB_SUPERUSER_EMAIL && PB_SUPERUSER_PASSWORD) {
    const auth = await api("collections/_superusers/auth-with-password", {
      method: "POST",
      body: { identity: PB_SUPERUSER_EMAIL, password: PB_SUPERUSER_PASSWORD },
    });
    token = auth.token;
  } else throw new Error("Set PB_SUPERUSER_EMAIL and PB_SUPERUSER_PASSWORD, or PB_SUPERUSER_TOKEN.");
  await api("collections?perPage=1"); // superusers only, so a wrong kind of token stops here
  console.log(`Connected to PocketBase at ${new URL(pbUrl()).host}`);
}

export async function list(collection, params = {}) {
  const out = [];
  for (let page = 1; ; page++) {
    const r = await api(`collections/${collection}/records?${new URLSearchParams({ ...params, page, perPage: 500 })}`);
    out.push(...r.items);
    if (page >= r.totalPages) return out;
  }
}

export const create = (collection, body) => api(`collections/${collection}/records`, { method: "POST", body });

export async function getSetting(key) {
  return (await list("sg_settings")).find((s) => s.key === key)?.value;
}

export async function setSetting(key, value) {
  const row = (await list("sg_settings")).find((s) => s.key === key);
  if (row) await api(`collections/sg_settings/records/${row.id}`, { method: "PATCH", body: { value } });
  else await create("sg_settings", { key, value });
}

export function run(main) {
  main().then(
    () => process.exit(process.exitCode ?? 0),
    (e) => {
      console.error(`FAILED: ${e.cause?.code ? `${e.cause.code} ` : ""}${e.message}`);
      process.exit(1);
    }
  );
}
