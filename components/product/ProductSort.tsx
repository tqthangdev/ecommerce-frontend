"use client";

import { useRouter, useSearchParams } from "next/navigation";

const DEFAULT_SORT = "CREATED_AT,desc";

export default function ProductSort() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? DEFAULT_SORT;

  function changeSort(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === DEFAULT_SORT) {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }
    params.set("page", "1");
    const query = params.toString();
    router.push(query ? `/products?${query}` : "/products");
  }

  return (
    <label className="flex items-center gap-3 text-sm text-[var(--foreground-muted)]">
      <span className="whitespace-nowrap">Sort by</span>
      <select
        value={sort}
        onChange={(e) => changeSort(e.target.value)}
        className="min-w-[142px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] outline-none transition focus:border-[var(--primary)]"
        aria-label="Sort products"
      >
        <option value={DEFAULT_SORT}>Newest</option>
        <option value="NAME,asc">Name: A-Z</option>
        <option value="NAME,desc">Name: Z-A</option>
      </select>
    </label>
  );
}
