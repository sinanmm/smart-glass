"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { MediaRow } from "@/server/projects";
import { deleteMediaAction, moveMediaAction, updateMediaAction } from "@/server/actions";
import { ConfirmButton } from "./ConfirmButton";
import { dangerButton, Field, FormMessage, inputClass, panel, smallButton } from "./form";

const ROLES = { gallery: "Gallery", cover: "Cover image", clear: "Clear state", private: "Private state" };

function MediaCard({ media, first, last }: { media: MediaRow; first: boolean; last: boolean }) {
  const [state, action, pending] = useActionState(updateMediaAction, {});
  return (
    <li className={`${panel} p-3 space-y-3`}>
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#16382E]">
        {media.kind === "image" ? (
          <Image src={media.url} alt={media.alt} fill sizes="280px" className="object-contain" />
        ) : (
          <video src={media.url} controls preload="metadata" className="w-full h-full" />
        )}
      </div>
      <form action={action} className="space-y-2.5">
        <input type="hidden" name="mediaId" value={media.id} />
        <Field label="Description">
          <input key={media.alt} name="alt" defaultValue={media.alt} maxLength={255} className={inputClass} />
        </Field>
        <Field label="Use as">
          <select key={media.role} name="role" defaultValue={media.role} disabled={media.kind === "video"} className={inputClass}>
            {Object.entries(ROLES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          {media.kind === "video" && <input type="hidden" name="role" value="gallery" />}
        </Field>
        <button disabled={pending} className={smallButton}>Save</button>
        <FormMessage state={state} />
      </form>
      <div className="flex gap-2 pt-1">
        <form action={moveMediaAction} className="flex gap-1">
          <input type="hidden" name="mediaId" value={media.id} />
          <button name="dir" value="up" aria-label="Move earlier" disabled={first} className={smallButton}>←</button>
          <button name="dir" value="down" aria-label="Move later" disabled={last} className={smallButton}>→</button>
        </form>
        <form action={deleteMediaAction} className="ml-auto">
          <input type="hidden" name="mediaId" value={media.id} />
          <ConfirmButton className={dangerButton} confirm="Delete this file from the project?">Delete</ConfirmButton>
        </form>
      </div>
    </li>
  );
}

export function MediaManager({ projectId, media }: { projectId: number; media: MediaRow[] }) {
  const router = useRouter();
  const [progress, setProgress] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  async function upload(files: File[]) {
    const failed: string[] = [];
    setErrors([]);
    // One at a time keeps memory use low on shared hosting and preserves the chosen order.
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
      try {
        const res = await fetch(`/api/admin/media?project=${projectId}`, {
          method: "POST",
          headers: { "x-sg-upload": "1", "Content-Type": "application/octet-stream" },
          body: file,
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          failed.push(`${file.name}: ${body?.message ?? "Upload failed. The file may be too large for the server."}`);
        }
      } catch {
        failed.push(`${file.name}: The connection was interrupted.`);
      }
    }
    setErrors(failed);
    setProgress("");
    router.refresh();
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold text-[#0D3328] mb-3">Images and videos</h2>
      <div className={`${panel} p-4 mb-4`}>
        <Field label="Add files" hint="JPG, PNG, WebP or AVIF up to 20 MB. MP4 or WebM up to 100 MB.">
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
            disabled={progress !== ""}
            className={inputClass}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (files.length) void upload(files);
            }}
          />
        </Field>
        <p role="status" className="mt-2 text-sm font-semibold text-[#14533E] empty:hidden">{progress}</p>
        {errors.length > 0 && (
          <ul role="alert" className="mt-2 text-sm font-semibold text-[#9B1C1C]">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}
      </div>
      {media.length === 0 ? (
        <p className="text-sm text-[#244F42]">No files yet. Add at least one image before publishing.</p>
      ) : (
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {media.map((m, i) => <MediaCard key={m.id} media={m} first={i === 0} last={i === media.length - 1} />)}
        </ul>
      )}
    </section>
  );
}
