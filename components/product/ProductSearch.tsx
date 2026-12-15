"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

export default function ProductSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const keywordFromUrl = searchParams.get("keyword") ?? "";
  const [keyword, setKeyword] = useState(keywordFromUrl);

  useEffect(() => {
    setKeyword(keywordFromUrl);
  }, [keywordFromUrl]);

  function searchProduct(value = keyword) {
    const params = new URLSearchParams(searchParams.toString());
    const nextKeyword = value.trim();

    if (nextKeyword) {
      params.set("keyword", nextKeyword);
    } else {
      params.delete("keyword");
    }

    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  }

  function clearSearch() {
    setKeyword("");
    searchProduct("");
  }

  return (
    <div className="flex w-full items-center gap-2 sm:min-w-0">
      <div className="relative min-w-0 flex-1">
        <label htmlFor="product-search" className="sr-only">
          Search products
        </label>
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-subtle)]"
        />
        <input
          id="product-search"
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              searchProduct();
            }
          }}
          placeholder="Search products"
          className="h-12 w-full rounded-[var(--ui-radius-control)] border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-10 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--foreground-subtle)] focus:border-[var(--primary)]"
        />

        {keyword && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute inset-y-0 right-2 grid w-9 place-items-center rounded-full text-[var(--foreground-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
            aria-label="Clear search"
          >
            <X size={17} />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => searchProduct()}
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[var(--ui-radius-control)] bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)]"
      >
        Search
      </button>
    </div>
  );
}
