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
    <select
      value={sort}
      onChange={(e) => changeSort(e.target.value)}
      className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"
      aria-label="Sort products"
    >
      <option value={DEFAULT_SORT}>Newest</option>
      <option value="NAME,asc">Name: A-Z</option>
      <option value="NAME,desc">Name: Z-A</option>
    </select>
  );
}
