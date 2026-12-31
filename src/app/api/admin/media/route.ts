import { revalidateTag } from "next/cache";
import { audit, getAdmin } from "@/server/auth";
import { exec, logError, query } from "@/server/db";
import { removeUnused, storeUpload, UploadError } from "@/server/media";
import { PROJECTS_TAG } from "@/server/projects";

const SITE_HOSTS = ["www.sgsmartglass.com", "sgsmartglass.com"];

const fail = (message: string, status: number) => Response.json({ message }, { status });

/** Raw-body upload: POST /api/admin/media?project=<id>. The body is streamed to disk, not buffered. */
export async function POST(req: Request) {
  // CSRF: SameSite=Strict cookie, plus same-origin Origin, plus a header cross-site forms cannot send.
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const origin = req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || ![host, ...SITE_HOSTS].includes(new URL(origin).host) || req.headers.get("x-sg-upload") !== "1") {
    return fail("Request blocked.", 403);
  }
  try {
    const admin = await getAdmin();
    if (!admin || admin.mustChangePassword) return fail("Please log in again.", 401);
    const id = Number(new URL(req.url).searchParams.get("project"));
    if (!Number.isSafeInteger(id) || id < 1 || !req.body) return fail("Invalid request.", 400);
    const [project] = await query<{ title: string }>("SELECT title FROM sg_projects WHERE id = ?", [id]);
    if (!project) return fail("Project not found.", 404);

    const file = await storeUpload(req.body);
    const [dupe] = await query("SELECT id FROM sg_project_media WHERE project_id = ? AND content_sha256 = ? LIMIT 1", [id, file.sha256]);
    if (dupe) return fail("This file is already in the project.", 409);
    try {
      await exec(
        `INSERT INTO sg_project_media (project_id, kind, role, url, alt, width, height, bytes, content_sha256, sort_order, created_at)
         SELECT ?, ?, 'gallery', ?, ?, ?, ?, ?, ?, COALESCE(MAX(sort_order), 0) + 1, UTC_TIMESTAMP() FROM sg_project_media WHERE project_id = ?`,
        [id, file.kind, file.url, project.title, file.width, file.height, file.bytes, file.sha256, id]
      );
    } catch (e) {
      await removeUnused([file.url]);
      throw e;
    }
    await audit(admin.id, "media.uploaded", `project:${id}`);
    revalidateTag(PROJECTS_TAG, { expire: 0 });
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message, 400);
    logError("upload", e);
    return fail("Upload failed. Please try again.", 500);
  }
}
