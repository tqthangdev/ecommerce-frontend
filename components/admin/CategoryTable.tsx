"use client";

import { useState } from "react";
import Link from "next/link";
import { Category } from "@/types/product";
import { deleteCategory } from "@/services/admin/category.admin.service";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

type Props = {
  categories: Category[];
  onDeleted?: () => void;
};

export default function CategoryTable({ categories, onDeleted }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<{
    id: number;
    name: string;
  } | null>(null);

  function handleDelete(id: number, name: string) {
    setSelectedCategory({ id, name });
    setOpen(true);
  }

  async function confirmDelete() {
    if (!selectedCategory) return;

    try {
      setLoading(true);

      await deleteCategory(selectedCategory.id);

      setOpen(false);
      setSelectedCategory(null);

      onDeleted?.();
    } finally {
      setLoading(false);
    }
  }

  function closeDialog() {
    if (loading) return;

    setOpen(false);
    setSelectedCategory(null);
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px]">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
              <th className="p-4 text-left">Slug</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-sm">Action</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-t border-slate-100 transition-colors hover:bg-slate-50">
                <td className="p-4">{category.name}</td>

                <td className="p-4 text-gray-500">{category.slug}</td>

                <td className="p-4">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      category.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {category.active ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="space-x-3 p-4 text-center">
                  <Link
                    href={`/admin/categories/${category.id}/edit`}
                    className="font-medium text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(category.id, category.name)}
                    className="font-medium text-red-600 hover:text-red-700 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={open}
        title="Delete Category"
        description={`Delete "${selectedCategory?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        loading={loading}
        onConfirm={confirmDelete}
        onCancel={closeDialog}
      />
    </>
  );
}
