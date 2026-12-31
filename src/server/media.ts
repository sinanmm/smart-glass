import "server-only";
import crypto from "node:crypto";
import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import sharp from "sharp";
import { query } from "./db";

export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

/** Lives outside the application folder so deployments never touch it. Must match scripts/lib.mjs. */
export const mediaDir = () =>
  path.resolve(/* turbopackIgnore: true */ process.env.MEDIA_DIR || path.join(os.homedir(), "sg-smart-glass-media"));

export const MEDIA_TYPES: Record<string, string> = { webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };

/** Maps a public file name to a path, rejecting anything that is not a name this module generated. */
export function mediaPath(name: string): string | null {
  return /^[a-f0-9]{40}\.(webp|mp4|webm)$/.test(name) ? path.join(mediaDir(), name) : null;
}

export class UploadError extends Error {}

export interface StoredMedia {
  kind: "image" | "video";
  url: string;
  sha256: string;
  bytes: number;
  width: number | null;
  height: number | null;
}

/** The type is decided from the bytes, never from the client's file name or Content-Type. */
function sniff(head: Buffer): "image" | "mp4" | "webm" | null {
  if (head.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image";
  if (head.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "image";
  if (head.toString("latin1", 0, 4) === "RIFF" && head.toString("latin1", 8, 12) === "WEBP") return "image";
  if (head.toString("latin1", 4, 8) === "ftyp") {
    const brand = head.toString("latin1", 8, 12);
    if (/^(avif|avis)$/.test(brand)) return "image";
    if (/^(isom|iso\d|mp4\d|avc1|M4V |dash|MSNV)$/.test(brand)) return "mp4";
    return null;
  }
  if (head.subarray(0, 4).equals(Buffer.from("1a45dfa3", "hex")) && head.includes("webm")) return "webm";
  return null;
}

export async function storeUpload(body: ReadableStream<Uint8Array>): Promise<StoredMedia> {
  const dir = mediaDir();
  await fs.mkdir(dir, { recursive: true });
  const tmp = path.join(dir, `upload-${crypto.randomUUID()}.tmp`);
  const hash = crypto.createHash("sha256");
  let bytes = 0;
  try {
    await pipeline(
      Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]),
      new Transform({
        transform(chunk: Buffer, _enc, cb) {
          bytes += chunk.length;
          if (bytes > MAX_VIDEO_BYTES) return cb(new UploadError("File is larger than 100 MB."));
          hash.update(chunk);
          cb(null, chunk);
        },
      }),
      createWriteStream(tmp, { flags: "wx", mode: 0o640 })
    );
    const handle = await fs.open(tmp);
    const { buffer } = await handle.read(Buffer.alloc(64), 0, 64, 0);
    await handle.close();
    const type = sniff(buffer);
    if (!type) throw new UploadError("Unsupported file. Use JPG, PNG, WebP, AVIF, MP4 or WebM.");
    const sha256 = hash.digest("hex");
    const name = `${sha256.slice(0, 40)}.${type === "image" ? "webp" : type}`;
    const dest = path.join(dir, name);

    if (type !== "image") {
      await fs.rename(tmp, dest);
      return { kind: "video", url: `/media/${name}`, sha256, bytes, width: null, height: null };
    }
    if (bytes > MAX_IMAGE_BYTES) throw new UploadError("Images must be 20 MB or smaller.");
    // Re-encoding strips metadata (including GPS) and anything hidden inside the file.
    const out = `${tmp}.webp`;
    try {
      const info = await sharp(tmp, { limitInputPixels: 50_000_000 })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(out);
      await fs.rename(out, dest);
      return { kind: "image", url: `/media/${name}`, sha256, bytes: info.size, width: info.width, height: info.height };
    } catch {
      throw new UploadError("The image could not be read.");
    } finally {
      await fs.rm(out, { force: true });
    }
  } finally {
    await fs.rm(tmp, { force: true });
  }
}

/** Deletes uploaded files that no project uses any more. Images shipped with the website are never touched. */
export async function removeUnused(urls: string[]) {
  for (const url of new Set(urls)) {
    const file = url.startsWith("/media/") ? mediaPath(url.slice(7)) : null;
    if (!file) continue;
    const [{ n }] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM sg_project_media WHERE url = ?", [url]);
    if (Number(n) === 0) await fs.rm(file, { force: true });
  }
}
