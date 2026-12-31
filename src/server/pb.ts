import "server-only";

export class PbError extends Error {
  readonly code: string;
  constructor(
    readonly status: number,
    message: string,
    /** Validation code per field, e.g. { slug: "validation_not_unique" }. */
    readonly fields: Record<string, string> = {}
  ) {
    super(message);
    this.code = `HTTP_${status}`;
  }
}

// Spelled exactly as the variable is named in Hostinger hPanel. Holds the PocketBase address.
export const isDatabaseConfigured = () => Boolean(process.env.DTABASE_URL);

/** Accepts the bare address as well as a copied dashboard (/_/) or API (/api/) link. Must match scripts/pb.mjs. */
export function pbUrl(): string {
  const raw = process.env.DTABASE_URL?.trim() ?? "";
  if (!URL.canParse(raw) || !/^https?:$/.test(new URL(raw).protocol)) {
    throw Object.assign(new Error("DTABASE_URL is not a PocketBase http(s) address"), { code: "DTABASE_URL_NOT_HTTP" });
  }
  const { origin, pathname } = new URL(raw);
  return origin + pathname.replace(/\/(_|api)(\/.*)?$/, "").replace(/\/+$/, "");
}

interface Options {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  token?: string;
  body?: Record<string, unknown> | FormData;
  headers?: Record<string, string>;
  timeout?: number;
}

export async function pb<T = unknown>(path: string, { method = "GET", token, body, headers, timeout = 8_000 }: Options = {}): Promise<T> {
  const form = body instanceof FormData;
  const res = await fetch(`${pbUrl()}/api/${path}`, {
    method,
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
    headers: {
      ...(token && { Authorization: token }),
      ...(body && !form && { "Content-Type": "application/json" }),
      ...headers,
    },
    body: form ? body : body && JSON.stringify(body),
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    const fields = Object.entries((data?.data ?? {}) as Record<string, { code?: string }>).map(([k, v]) => [k, v?.code ?? ""]);
    throw new PbError(res.ok ? 502 : res.status, String(data?.message ?? "Not a PocketBase response"), Object.fromEntries(fields));
  }
  return data as T;
}

export interface ListQuery {
  filter?: string;
  sort?: string;
  page?: number;
  perPage?: number;
  fields?: string;
}

const records = (collection: string, id = "") => `collections/${collection}/records${id && `/${id}`}`;

export function listPage<T>(collection: string, query: ListQuery = {}, options: Options = {}) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v) params.set(k, String(v));
  return pb<{ items: T[]; totalItems: number; totalPages: number }>(`${records(collection)}?${params}`, options);
}

export async function listAll<T>(collection: string, query: ListQuery = {}, options: Options = {}): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; ; page++) {
    const { items, totalPages } = await listPage<T>(collection, { ...query, page, perPage: 500 }, options);
    out.push(...items);
    if (page >= totalPages) return out;
  }
}

export const create = <T>(collection: string, token: string, body: Options["body"], timeout?: number) =>
  pb<T>(records(collection), { method: "POST", token, body, timeout });
export const update = <T>(collection: string, id: string, token: string, body: Options["body"], timeout?: number) =>
  pb<T>(records(collection, id), { method: "PATCH", token, body, timeout });
export const remove = (collection: string, id: string, options: Options) =>
  pb<void>(records(collection, id), { ...options, method: "DELETE" });

export const isId = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9]{15}$/.test(v);

/** Quotes a value for a filter. Backslash and % are dropped: they would act as an escape and a wildcard. */
export const quote = (v: string) => `'${v.replace(/[\\%]/g, "").replace(/'/g, "\\'")}'`;

/** True when a write was refused by a unique index. */
export const isDuplicate = (e: unknown) => e instanceof PbError && Object.values(e.fields).includes("validation_not_unique");

/** Logs an error's code only: messages can contain hosts, users or values. */
export function logError(scope: string, e: unknown) {
  const err = e as { code?: string; name?: string; cause?: { code?: string } };
  console.error(`[${scope}] ${err?.code || err?.cause?.code || err?.name || "unknown"}`);
}
