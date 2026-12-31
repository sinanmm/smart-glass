"use client";

import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { productCategories, type Product } from "@/content/products";
import { saveProductAction } from "@/server/product-actions";
import { Field, FormMessage, inputClass, panel } from "./form";
import { PairsField } from "./PairsField";

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProductAction, {});
  const area = (name: string, label: string, value = "", max = 1000, hint?: string, rows = 3) => (
    <Field label={label} hint={hint}>
      <textarea name={name} defaultValue={value} rows={rows} maxLength={max} className={inputClass} />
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
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="Name">
          <input name="name" required minLength={2} maxLength={200} defaultValue={product?.name} className={inputClass} />
        </Field>
        {line("slug", "URL name", product?.slug, 120, product ? "Changing this redirects the old address automatically." : "Leave empty to create it from the name.")}
        <Field label="Category" hint="Decides the section on the products page and the page layout.">
          <select name="category" defaultValue={product?.category} className={inputClass}>
            {Object.entries(productCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        {line("categoryLabel", "Category label", product?.categoryLabel, 100, "Shown on the product. Leave empty to use the category name.")}
        {line("tagline", "Tagline", product?.tagline)}
        {line("badge", "Badge", product?.badge, 60, "Short label on the image, such as Most Popular.")}
      </div>
      <Field label="Short description" hint="Shown in product cards.">
        <textarea name="description" required defaultValue={product?.description} rows={2} maxLength={1000} className={inputClass} />
      </Field>
      {area("fullDescription", "Full description", product?.fullDescription, 5000, "Shown on the product page.", 5)}
      <div className="grid lg:grid-cols-2 gap-5">
        {area("features", "Features", product?.features.join("\n"), 9000, "One per line. The first three appear on product cards.", 8)}
        {area("applications", "Recommended applications", product?.applications.join("\n"), 9000, "One per line.", 8)}
      </div>
      <PairsField name="specs" label="Specifications" columns={["Name", "Value"]} initial={product?.approvedSpecs.map((s) => [s.label, s.value])} />
      <PairsField name="advantages" label="Features and advantages table" columns={["Feature", "Advantage"]} initial={product?.featuresAndAdvantages?.map((r) => [r.feature, r.advantage])} />
      {line("clearViewNote", "Footnote", product?.clearViewNote, 500, "Shown below the specifications.")}
      <details>
        <summary className="text-sm font-bold text-[#14533E] cursor-pointer">Search engines</summary>
        <div className="grid sm:grid-cols-2 gap-5 mt-4">
          {line("seoTitle", "Search title", product?.seoTitle, 200, "Leave empty to use the product name.")}
          {line("seoDescription", "Search description", product?.seoDescription, 320, "About 150 characters. Leave empty to use the short description.")}
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" isLoading={pending}>{product ? "Save changes" : "Create draft"}</Button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
