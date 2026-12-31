import "server-only";
import { MEDIA_TYPES } from "./media";
import { isId, logError, pbUrl } from "./pb";

const PASS = ["content-length", "content-range", "accept-ranges", "etag", "last-modified"];

/** Serves media from PocketBase storage under the site's own address, with byte ranges so videos can seek. */
export async function serveMedia(collection: "sg_media" | "sg_product_media", req: Request, params: Promise<{ id: string; file: string }>) {
  const { id, file } = await params;
  const type = /^[a-z0-9_]+\.(webp|mp4|webm)$/i.exec(file)?.[1];
  if (!isId(id) || !type) return new Response("Not found", { status: 404 });

  const headers = new Headers({ "Accept-Encoding": "identity" });
  for (const name of ["range", "if-range", "if-none-match", "if-modified-since"]) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }
  // Limits the wait for an answer, not the length of the transfer.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 10_000);
  req.signal.addEventListener("abort", () => abort.abort());
  let res;
  try {
    res = await fetch(`${pbUrl()}/api/files/${collection}/${id}/${file}`, { headers, signal: abort.signal, cache: "no-store" });
  } catch (e) {
    logError("media", e);
    return new Response("Temporarily unavailable", { status: 503, headers: { "Retry-After": "60" } });
  } finally {
    clearTimeout(timer);
  }
  if (![200, 206, 304, 416].includes(res.status)) {
    await res.body?.cancel();
    return new Response("Not found", { status: res.status >= 500 ? 502 : 404 });
  }
  const out = new Headers({ "Content-Type": MEDIA_TYPES[type.toLowerCase()], "X-Content-Type-Options": "nosniff" });
  if (res.status !== 416) out.set("Cache-Control", "public, max-age=31536000, immutable"); // file names are never reused
  for (const name of PASS) {
    const value = res.headers.get(name);
    if (value) out.set(name, value);
  }
  return new Response(res.body, { status: res.status, headers: out });
}
