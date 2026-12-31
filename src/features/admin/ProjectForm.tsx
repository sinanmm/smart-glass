"use client";

import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { projectCategories, type ProjectItem } from "@/content/projects";
import { saveProjectAction } from "@/server/actions";
import { Field, FormMessage, inputClass, panel } from "./form";

export function ProjectForm({ project, note = "" }: { project?: ProjectItem; note?: string }) {
  const [state, action, pending] = useActionState(saveProjectAction, {});
  const area = (name: string, label: string, value = "", hint?: string, rows = 3) => (
    <Field label={label} hint={hint}>
      <textarea name={name} defaultValue={value} rows={rows} maxLength={3000} className={inputClass} />
    </Field>
  );
  const line = (name: string, label: string, value = "", max = 200, hint?: string) => (
    <Field label={label} hint={hint}>
      <input name={name} defaultValue={value} maxLength={max} className={inputClass} />
    </Field>
  );
  return (
    <form
      // onSubmit instead of action: React would otherwise reset the fields when validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className={`${panel} p-5 sm:p-6 space-y-5`}
    >
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="Title">
          <input name="title" required minLength={3} maxLength={200} defaultValue={project?.title} className={inputClass} />
        </Field>
        {line("slug", "URL name", project?.slug, 120, project ? "Changing this redirects the old address automatically." : "Leave empty to create it from the title.")}
        <Field label="Category">
          <select name="category" defaultValue={project?.category} className={inputClass}>
            {projectCategories.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        {line("location", "Location", project?.location)}
        {line("clientName", "Client", project?.clientName)}
        <label className="flex items-center gap-2.5 self-end pb-2.5 text-sm font-semibold text-[#14533E]">
          <input type="checkbox" name="featured" defaultChecked={project?.featured} className="w-4 h-4 accent-[#14533E]" />
          Show on the home page
        </label>
      </div>
      {area("summary", "Summary", project?.summary, "Shown under the title and in project cards.")}
      <div className="grid lg:grid-cols-3 gap-5">
        {area("clientRequirement", "Client requirement", project?.clientRequirement, undefined, 6)}
        {area("sgSolution", "SG solution", project?.sgSolution, undefined, 6)}
        {area("result", "Result", project?.result, undefined, 6)}
      </div>
      {area("highlights", "Highlights", project?.highlights.join("\n"), "One per line. The first two appear on project cards.")}
      <details open={Boolean(project?.testimonial)}>
        <summary className="text-sm font-bold text-[#14533E] cursor-pointer">Client testimonial</summary>
        <div className="grid sm:grid-cols-2 gap-5 mt-4">
          <div className="sm:col-span-2">{area("quote", "Quote", project?.testimonial?.quote)}</div>
          {line("quoteAuthor", "Name", project?.testimonial?.author, 120)}
          {line("quoteRole", "Role", project?.testimonial?.role, 160)}
        </div>
      </details>
      <details>
        <summary className="text-sm font-bold text-[#14533E] cursor-pointer">Search engines and internal note</summary>
        <div className="grid sm:grid-cols-2 gap-5 mt-4">
          {line("seoTitle", "Search title", project?.seoTitle, 200, "Leave empty to use the project title.")}
          {line("seoDescription", "Search description", project?.seoDescription, 320, "About 150 characters. Leave empty to use the summary.")}
          <div className="sm:col-span-2">{line("note", "Internal note", note, 500, "Never shown on the website.")}</div>
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" isLoading={pending}>{project ? "Save changes" : "Create draft"}</Button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
