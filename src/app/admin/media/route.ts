import { revalidateTag } from "next/cache";
import { audit, getAdmin } from "@/server/auth";
import { UploadError, withUpload } from "@/server/media";
import { create, isDuplicate, isId, listAll, logError } from "@/server/pb";
import { PROJECTS_TAG } from "@/server/projects";

const SITE_HOSTS = ["www.sgsmartglass.com", "sgsmartglass.com"];

const fail = (message: string, status: number) => Response.json({ message }, { status });

/** Raw-body upload: POST /admin/media?project=<id>. The body is streamed to disk, not buffered. */
export async function POST(req: Request) {
  // Not under /api: on the live domain PocketBase answers every /api/ address.
  // CSRF: SameSite=Strict cookie, plus same-origin Origin, plus a header cross-site forms cannot send.
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const origin = req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || ![host, ...SITE_HOSTS].includes(new URL(origin).host) || req.headers.get("x-sg-upload") !== "1") {
    return fail("Request blocked.", 403);
  }
  try {
    const admin = await getAdmin();
    if (!admin) return fail("Please log in again.", 401);
    const id = new URL(req.url).searchParams.get("project");
    if (!isId(id) || !req.body) return fail("Invalid request.", 400);
    const [project] = await listAll<{ title: string }>("sg_projects", { filter: `id = '${id}'`, fields: "id,title" }, admin);
    if (!project) return fail("Project not found.", 404);

    const saved = await withUpload(req.body, async (media) => {
      const existing = await listAll<{ content_sha256: string; sort_order: number }>("sg_media", { filter: `project = '${id}'`, fields: "content_sha256,sort_order" }, admin);
      if (existing.some((m) => m.content_sha256 === media.sha256)) return false;
      const form = new FormData();
      const values = {
        project: id, kind: media.kind, role: "gallery", alt: project.title, bytes: media.bytes, content_sha256: media.sha256,
        width: media.width ?? 0, height: media.height ?? 0, sort_order: Math.max(0, ...existing.map((m) => m.sort_order)) + 1,
      };
      for (const [k, v] of Object.entries(values)) form.set(k, String(v));
      form.set("file", media.file);
      await create("sg_media", admin.token, form, 300_000);
      return true;
    });
    if (!saved) return fail("This file is already in the project.", 409);
    await audit(admin, "media.uploaded", `project:${id}`);
    revalidateTag(PROJECTS_TAG, { expire: 0 });
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message, 400);
    if (isDuplicate(e)) return fail("This file is already in the project.", 409);
    logError("upload", e);
    return fail("Upload failed. Please try again.", 500);
  }
}
