"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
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
    <aside className="h-fit self-start rounded-[1.25rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal
            size={17}
            aria-hidden="true"
            className="text-[var(--primary)]"
          />
          <h2 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
            Filters
          </h2>
        </div>
        {hasActiveSearchOrFilter && (
          <button
            type="button"
            className="text-xs font-semibold text-[var(--primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--primary-hover)]"
            onClick={clearAll}
          >
            Clear all
          </button>
        )}
      </div>

      <div className="border-t border-[var(--border)] pt-5">
        <h3 className="mb-4 text-sm font-semibold text-[var(--foreground)]">
          Category
        </h3>
        <div className="space-y-3">
          <label className="flex min-h-6 cursor-pointer items-center gap-3 text-sm text-[var(--foreground-muted)] transition-colors hover:text-[var(--foreground)]">
            <input
              type="radio"
              name="category"
              checked={!currentCategoryId}
              onChange={() => updateParam("categoryId", "")}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            <span>All categories</span>
          </label>

          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex min-h-6 cursor-pointer items-center gap-3 text-sm text-[var(--foreground-muted)] transition-colors hover:text-[var(--foreground)]"
            >
              <input
                type="radio"
                name="category"
                checked={currentCategoryId === String(cat.id)}
                onChange={() => updateParam("categoryId", String(cat.id))}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              <span>{cat.name}</span>
            </label>
          ))}
          {categoriesQuery.isError && (
            <p className="text-xs text-[var(--foreground-muted)]">
              Categories could not be loaded.
            </p>
          )}
        </div>
      </div>

      <div className="mt-7 border-t border-[var(--border)] pt-5">
        <h3 className="mb-4 text-sm font-semibold text-[var(--foreground)]">
          Price range
        </h3>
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
          className="mt-5 min-h-11 w-full rounded-[var(--ui-radius-control)] bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
        >
          Apply price range
        </button>
      </div>
    </aside>
  );
}

export default function ProductFilter() {
  return <FilterContent />;
}
