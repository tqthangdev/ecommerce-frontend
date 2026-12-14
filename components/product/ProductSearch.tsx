"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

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
    <div className="flex w-full gap-2 sm:w-auto">
      <div className="relative">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              searchProduct();
            }
          }}
          placeholder="Search products..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 sm:w-64"
        />

        {keyword && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-black"
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => searchProduct()}
        className="shrink-0 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
      >
        Search
      </button>
    </div>
  );
}
