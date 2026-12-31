"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deleteProductMediaAction, moveProductMediaAction, updateProductMediaAction } from "@/server/product-actions";
import type { MediaUse, ProductMediaRow } from "@/server/products";
import { ConfirmButton } from "./ConfirmButton";
import { dangerButton, Field, FormMessage, inputClass, panel, smallButton } from "./form";

const USES: Record<MediaUse, string> = {
  cover: "Cover", clear: "Clear state", private: "Private state", site: "Site photo", diagram: "Diagram", gallery: "Gallery",
};
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm";

interface CardProps {
  media: ProductMediaRow;
  first: boolean;
  last: boolean;
  busy: boolean;
  onReplace: (file: File) => void;
}

function MediaCard({ media, first, last, busy, onReplace }: CardProps) {
  const [state, action, pending] = useActionState(updateProductMediaAction, {});
  const image = media.kind === "image";
  return (
    <li className={`${panel} p-3 space-y-3`}>
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#16382E]">
        {image ? (
          <Image src={media.url} alt={media.label} fill sizes="280px" className="object-contain" />
        ) : (
          <video src={media.url} controls preload="metadata" className="w-full h-full" />
        )}
      </div>
      <form action={action} className="space-y-2.5">
        <input type="hidden" name="mediaId" value={media.id} />
        <Field label="Label">
          <input key={media.label} name="label" defaultValue={media.label} maxLength={255} className={inputClass} />
        </Field>
        {image && (
          <fieldset key={media.uses.join()} className="grid grid-cols-2 gap-1.5 text-xs text-[#14533E]">
            <legend className="font-bold mb-1.5">Use as</legend>
            {(Object.keys(USES) as MediaUse[]).map((use) => (
              <label key={use} className="flex items-center gap-1.5">
                <input type="checkbox" name="uses" value={use} defaultChecked={media.uses.includes(use)} className="accent-[#14533E]" />
                {USES[use]}
              </label>
            ))}
          </fieldset>
        )}
        <button disabled={pending} className={smallButton}>Save</button>
        <FormMessage state={state} />
      </form>
      <div className="flex flex-wrap gap-2 pt-1">
        <form action={moveProductMediaAction} className="flex gap-1">
          <input type="hidden" name="mediaId" value={media.id} />
          <button name="dir" value="up" aria-label="Move earlier" disabled={first} className={smallButton}>←</button>
          <button name="dir" value="down" aria-label="Move later" disabled={last} className={smallButton}>→</button>
        </form>
        <label className={`${smallButton} focus-within:ring-2 focus-within:ring-[#59AA85] ${busy ? "opacity-40 pointer-events-none" : ""}`}>
          Replace
          <input
            type="file"
            accept={ACCEPT}
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) onReplace(file);
            }}
          />
        </label>
        <form action={deleteProductMediaAction} className="ml-auto">
          <input type="hidden" name="mediaId" value={media.id} />
          <ConfirmButton className={dangerButton} confirm="Delete this file from the product?">Delete</ConfirmButton>
        </form>
      </div>
    </li>
  );
}

export function ProductMediaManager({ productId, media }: { productId: string; media: ProductMediaRow[] }) {
  const router = useRouter();
  const [progress, setProgress] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  async function upload(files: File[], replace = "") {
    const failed: string[] = [];
    setErrors([]);
    // One at a time keeps memory use low on shared hosting and preserves the chosen order.
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
      try {
        const res = await fetch(`/admin/products/media?product=${productId}${replace && `&replace=${replace}`}`, {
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
        <Field label="Add files" hint="JPG, PNG, WebP or AVIF up to 20 MB. MP4 or WebM up to 100 MB. A product with a clear and a private image shows the comparison slider.">
          <input
            type="file"
            multiple
            accept={ACCEPT}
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
          {media.map((m, i) => (
            <MediaCard
              key={m.id}
              media={m}
              first={i === 0}
              last={i === media.length - 1}
              busy={progress !== ""}
              onReplace={(file) => void upload([file], m.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
