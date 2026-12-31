import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { projectCategories } from "@/content/projects";
import { AdminShell } from "@/features/admin/AdminShell";
import { ConfirmButton } from "@/features/admin/ConfirmButton";
import { dangerButton, inputClass, panel, smallButton, StatusPill } from "@/features/admin/form";
import { deleteProjectAction, moveProjectAction, setStatusAction } from "@/server/actions";
import { requireAdmin } from "@/server/auth";
import { query } from "@/server/db";

export const metadata: Metadata = { title: "Projects" };

const PAGE_SIZE = 20;

interface ListRow {
  id: number;
  title: string;
  slug: string;
  category: string;
  location: string;
  status: "draft" | "published";
  is_featured: number;
  cover: string | null;
  media: number;
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const q = one("q").trim().slice(0, 100);
  const category = projectCategories.find((c) => c !== "All" && c === one("category")) ?? "";
  const status = ["draft", "published"].includes(one("status")) ? one("status") : "";
  const filtered = Boolean(q || category || status);

  const where: string[] = [];
  const params: string[] = [];
  if (q) {
    where.push("(p.title LIKE ? OR p.client_name LIKE ? OR p.location LIKE ? OR p.slug LIKE ?)");
    params.push(...Array(4).fill(`%${q.replace(/[\\%_]/g, "\\$&")}%`));
  }
  if (category) { where.push("p.category = ?"); params.push(category); }
  if (status) { where.push("p.status = ?"); params.push(status); }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [{ n }] = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM sg_projects p ${clause}`, params);
  const total = Number(n);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(one("page"), 10) || 1));
  const [rows, activity, [setting]] = await Promise.all([
    query<ListRow>(
      `SELECT p.id, p.title, p.slug, p.category, p.location, p.status, p.is_featured,
         (SELECT COUNT(*) FROM sg_project_media m WHERE m.project_id = p.id) AS media,
         (SELECT m.url FROM sg_project_media m WHERE m.project_id = p.id AND m.kind = 'image'
            ORDER BY FIELD(m.role, 'cover', 'clear', 'private', 'gallery'), m.sort_order, m.id LIMIT 1) AS cover
       FROM sg_projects p ${clause} ORDER BY p.sort_order, p.id LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
      params
    ),
    query<{ id: number; action: string; target: string; created_at: Date }>(
      "SELECT id, action, target, created_at FROM sg_audit_log ORDER BY id DESC LIMIT 10"
    ),
    query<{ v: string }>("SELECT v FROM sg_settings WHERE k = 'gallery_source'"),
  ]);
  const pageHref = (p: number) => `/admin?${new URLSearchParams({ q, category, status, page: String(p) })}`;

  return (
    <AdminShell title="Projects" actions={<Link href="/admin/projects/new" className={`${smallButton} !bg-[#14533E] !text-white`}>Add project</Link>}>
      {setting?.v !== "database" && (
        <p className="mb-5 text-sm font-semibold text-[#6B4E00] bg-[#F3E8C8] rounded-lg p-3">
          The website still shows its built-in gallery. Changes here go live once the import has been verified and activated.
        </p>
      )}
      <form className={`${panel} p-4 mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]`}>
        <input type="search" name="q" defaultValue={q} placeholder="Search title, client or location" aria-label="Search projects" className={inputClass} />
        <select name="category" defaultValue={category} aria-label="Category" className={inputClass}>
          <option value="">All categories</option>
          {projectCategories.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
        </select>
        <select name="status" defaultValue={status} aria-label="Status" className={inputClass}>
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button className={smallButton}>Apply</button>
      </form>

      <p className="text-sm text-[#244F42] mb-3">
        {total} {total === 1 ? "project" : "projects"}
        {filtered && <> found. <Link href="/admin" className="font-semibold underline">Clear filters</Link> to change the display order.</>}
      </p>

      <ul className="space-y-3">
        {rows.map((p, i) => {
          const position = (page - 1) * PAGE_SIZE + i;
          return (
            <li key={p.id} className={`${panel} p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-4`}>
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="relative w-24 h-16 shrink-0 rounded-lg overflow-hidden bg-[#D4ECE2]">
                  {p.cover && <Image src={p.cover} alt="" fill sizes="96px" className="object-cover" />}
                </div>
                <div className="min-w-0">
                  <Link href={`/admin/projects/edit?id=${p.id}`} className="block font-bold text-[#0D3328] hover:text-[#286497] break-words">{p.title}</Link>
                  <p className="mt-1 text-xs text-[#244F42] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <StatusPill status={p.status} />
                    <span>{p.category}</span>
                    {p.location && <span>{p.location}</span>}
                    <span>{Number(p.media)} files</span>
                    {p.is_featured === 1 && <span className="font-semibold">On home page</span>}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!filtered && (
                  <form action={moveProjectAction} className="flex gap-1">
                    <input type="hidden" name="id" value={p.id} />
                    <button name="dir" value="up" aria-label={`Move ${p.title} up`} disabled={position === 0} className={smallButton}>↑</button>
                    <button name="dir" value="down" aria-label={`Move ${p.title} down`} disabled={position === total - 1} className={smallButton}>↓</button>
                  </form>
                )}
                <Link href={`/admin/projects/edit?id=${p.id}`} className={smallButton}>Edit</Link>
                <Link href={`/admin/projects/preview?id=${p.id}`} className={smallButton}>Preview</Link>
                <form action={setStatusAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="status" value={p.status === "published" ? "draft" : "published"} />
                  <ConfirmButton className={smallButton}>{p.status === "published" ? "Unpublish" : "Publish"}</ConfirmButton>
                </form>
                <form action={deleteProjectAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmButton className={dangerButton} confirm={`Delete "${p.title}" and its uploaded files? This cannot be undone.`}>Delete</ConfirmButton>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
      {total === 0 && <p className={`${panel} p-8 text-center text-sm text-[#244F42]`}>{filtered ? "No projects match these filters." : "No projects yet. Add the first one."}</p>}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-3 mt-6 text-sm text-[#244F42]">
          {page > 1 && <Link href={pageHref(page - 1)} className={smallButton}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={pageHref(page + 1)} className={smallButton}>Next</Link>}
        </nav>
      )}

      <section className="mt-10">
        <h2 className="text-lg font-bold text-[#0D3328] mb-3">Recent activity</h2>
        <ul className={`${panel} divide-y divide-[#59AA85]/25 text-xs text-[#244F42]`}>
          {activity.map((a) => (
            <li key={a.id} className="flex flex-wrap justify-between gap-2 px-4 py-2.5">
              <span><strong className="text-[#0D3328]">{a.action}</strong> {a.target}</span>
              <time dateTime={a.created_at.toISOString()}>
                {a.created_at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}
              </time>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}
