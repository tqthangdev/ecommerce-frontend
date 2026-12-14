"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { publicCategoriesQuery } from "@/lib/queries";
import PriceRangeBar from "./PriceRangeBar";

const PRICE_RANGE = { min: 0, max: 50_000_000, step: 1_000_000 };
const RESET_KEYS = ["keyword", "categoryId", "minPrice", "maxPrice", "sort"];

function readPrice(value: string | null, fallback: number) {
  if (value === null) return fallback;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function FilterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const categoriesQuery = useQuery(publicCategoriesQuery());
  const categories = (categoriesQuery.data ?? []).filter((category) =>
    category.active
  );

  const currentCategoryId = searchParams.get("categoryId") ?? "";
  const priceMin = readPrice(searchParams.get("minPrice"), PRICE_RANGE.min);
  const priceMax = readPrice(searchParams.get("maxPrice"), PRICE_RANGE.max);

  const [draftMin, setDraftMin] = useState(priceMin);
  const [draftMax, setDraftMax] = useState(priceMax);

  useEffect(() => {
    setDraftMin(priceMin);
    setDraftMax(priceMax);
  }, [priceMin, priceMax, search]);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  }

  function applyPrice() {
    const params = new URLSearchParams(searchParams.toString());

    if (draftMin > PRICE_RANGE.min) {
      params.set("minPrice", String(draftMin));
    } else {
      params.delete("minPrice");
    }

    if (draftMax < PRICE_RANGE.max) {
      params.set("maxPrice", String(draftMax));
    } else {
      params.delete("maxPrice");
    }

    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  }

  const hasActiveSearchOrFilter = RESET_KEYS.some((key) =>
    searchParams.has(key)
  );

  function clearAll() {
    const params = new URLSearchParams(searchParams.toString());

    for (const key of RESET_KEYS) {
      params.delete(key);
    }

    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  }

  return (
    <aside className="h-fit self-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-lg font-bold tracking-tight text-slate-900">
        Filter
      </h2>

      <div className="mb-6">
        <h3 className="mb-3 font-semibold">Category</h3>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="category"
              checked={!currentCategoryId}
              onChange={() => updateParam("categoryId", "")}
            />
            <span>All Categories</span>
          </label>

          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="radio"
                name="category"
                checked={currentCategoryId === String(cat.id)}
                onChange={() => updateParam("categoryId", String(cat.id))}
              />
              <span>{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-semibold">Price</h3>
        <PriceRangeBar
          value={{ min: draftMin, max: draftMax }}
          min={PRICE_RANGE.min}
          max={PRICE_RANGE.max}
          step={PRICE_RANGE.step}
          onChange={(min, max) => {
            setDraftMin(min);
            setDraftMax(max);
          }}
        />
        <button
          type="button"
          onClick={applyPrice}
          className="mt-3 w-full rounded-xl bg-blue-700 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          Apply
        </button>
      </div>

      {hasActiveSearchOrFilter && (
        <button
          type="button"
          className="mt-4 text-sm text-red-500 hover:text-red-700"
          onClick={clearAll}
        >
          Clear all
        </button>
      )}
    </aside>
  );
}

export default function ProductFilter() {
  return <FilterContent />;
}
