import "server-only";
import crypto from "node:crypto";
import { createWriteStream, openAsBlob } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import sharp from "sharp";

export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export const MEDIA_TYPES: Record<string, string> = { webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };

const SITE_HOSTS = ["www.sgsmartglass.com", "sgsmartglass.com"];

/** CSRF: SameSite=Strict cookie, plus same-origin Origin, plus a header cross-site forms cannot send. */
export function isForeignUpload(req: Request): boolean {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const origin = req.headers.get("origin");
  return !origin || !URL.canParse(origin) || ![host, ...SITE_HOSTS].includes(new URL(origin).host) || req.headers.get("x-sg-upload") !== "1";
}

export class UploadError extends Error {}

export interface PreparedMedia {
  kind: "image" | "video";
  file: File;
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

/** Checks and converts an upload in a temporary folder, hands it to `save`, then always cleans up. */
export async function withUpload<T>(body: ReadableStream<Uint8Array>, save: (media: PreparedMedia) => Promise<T>): Promise<T> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "sg-upload-"));
  const source = path.join(dir, "source");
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
      createWriteStream(source, { flags: "wx", mode: 0o600 })
    );
    const handle = await fs.open(source);
    const { buffer } = await handle.read(Buffer.alloc(64), 0, 64, 0);
    await handle.close();
    const type = sniff(buffer);
    if (!type) throw new UploadError("Unsupported file. Use JPG, PNG, WebP, AVIF, MP4 or WebM.");
    const sha256 = hash.digest("hex");
    const name = `${sha256.slice(0, 16)}.${type === "image" ? "webp" : type}`;
    const asFile = async (from: string, mime: string) => new File([await openAsBlob(from, { type: mime })], name, { type: mime });

    if (type !== "image") {
      return await save({ kind: "video", file: await asFile(source, MEDIA_TYPES[type]), sha256, bytes, width: null, height: null });
    }
    if (bytes > MAX_IMAGE_BYTES) throw new UploadError("Images must be 20 MB or smaller.");
    const converted = path.join(dir, "converted.webp");
    // Re-encoding strips metadata (including GPS) and anything hidden inside the file.
    const info = await sharp(source, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(converted)
      .catch(() => {
        throw new UploadError("The image could not be read.");
      });
    return await save({
      kind: "image", file: await asFile(converted, MEDIA_TYPES.webp), sha256, bytes: info.size, width: info.width, height: info.height,
    });
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}
