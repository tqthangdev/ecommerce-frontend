"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createBrand,
  updateBrand,
} from "@/services/admin/brand.admin.service";
import { Brand } from "@/types/product";
import BackButton from "@/components/ui/BackButton";

type Props = {
  initial?: Brand;
  brandId?: number;
};

export default function BrandForm({ initial, brandId }: Props) {
  const router = useRouter();
  const isEdit = !!initial;

  const [name, setName] = useState(initial?.name ?? "");
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [saving, setSaving] = useState(false);

  async function submit() {
    setSaving(true);
    try {
      const payload = { name, logoUrl, description, active };
      if (isEdit && brandId) {
        await updateBrand(brandId, payload);
      } else {
        await createBrand(payload);
      }
      router.push("/admin/brands");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {isEdit ? "Edit Brand" : "Create Brand"}
        </h1>
        <BackButton label="Back to list" path="/admin/brands" />
      </div>
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Name</label>
          <input
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Logo URL</label>
          <input
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
            placeholder="https://..."
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Description</label>
          <textarea
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Active
        </label>

        <div className="flex gap-3">
          <button
            onClick={submit}
            disabled={saving || name.trim().length < 2}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create"}
          </button>
          <button
            onClick={() => router.push("/admin/brands")}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Cancel
          </button>
        </div>
      </section>
    </main>
  );
}
