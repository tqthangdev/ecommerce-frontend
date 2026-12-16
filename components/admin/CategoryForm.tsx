"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  createCategory,
  updateCategory,
} from "@/services/admin/category.admin.service";
import { Category } from "@/types/product";
import BackButton from "@/components/ui/BackButton";
import { getErrorMessage } from "@/lib/api";
import { invalidateCategoryQueries } from "@/lib/queries";

type Props = {
  initial?: Category;
  categoryId?: number;
};

export default function CategoryForm({ initial, categoryId }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = !!initial;

  const [name, setName] = useState(initial?.name ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setSaving(true);
    setError("");
    try {
      const payload = { name, imageUrl, description, active };
      if (isEdit && categoryId) {
        await updateCategory(categoryId, payload);
      } else {
        await createCategory(payload);
      }
      await invalidateCategoryQueries(queryClient);
      router.push("/admin/categories");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {isEdit ? "Edit Category" : "Create Category"}
        </h1>
        <BackButton label="Back to list" path="/admin/categories" />
      </div>
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}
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
          <label className="mb-1.5 block text-sm font-medium text-foreground">Image URL</label>
          <input
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
            placeholder="https://..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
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
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Active
        </label>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={saving || name.trim().length < 2}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/categories")}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Cancel
          </button>
        </div>
      </section>
    </main>
  );
}
