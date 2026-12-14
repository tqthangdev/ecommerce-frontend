"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import CategoryTable from "@/components/admin/CategoryTable";
import { getCategories } from "@/services/admin/category.admin.service";
import { Category } from "@/types/product";
import Loading from "@/components/ui/Loading";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getCategories();
      setCategories(result);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Categories</h1>
        <Link href="/admin/categories/create" className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800">
          + Add Category
        </Link>
      </div>
      <CategoryTable categories={categories} onDeleted={load} />
    </div>
  );
}
