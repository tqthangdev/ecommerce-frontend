import type { CSSProperties } from "react";
import type { Metadata } from "next";
import ProductSearch from "@/components/product/ProductSearch";
import ProductSort from "@/components/product/ProductSort";
import ProductFilter from "@/components/product/ProductFilter";
import ProductList from "@/components/product/ProductList";
import { getCategories } from "@/services/category.service";

export const metadata: Metadata = {
  title: "Products | Shopora",
  description:
    "Browse Shopora's product catalogue and filter products by category and price.",
};

type SearchParams = {
  categoryId?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  keyword?: string;
  page?: string;
};

type Props = {
  searchParams: Promise<SearchParams>;
};

const listingTheme = {
  "--background": "#f7f6f1",
  "--surface": "#fffefa",
  "--surface-muted": "#efede5",
  "--foreground": "#292b26",
  "--foreground-muted": "#666960",
  "--foreground-subtle": "#85877e",
  "--border": "#e4e0d7",
  "--border-strong": "#cbc5b9",
  "--primary": "#9f5037",
  "--primary-hover": "#843f2d",
  "--primary-active": "#6e3325",
  "--primary-foreground": "#fffdf9",
  "--focus-ring": "rgb(159 80 55 / 30%)",
  "--color-background": "#f7f6f1",
  "--color-surface": "#fffefa",
  "--color-surface-muted": "#efede5",
  "--color-foreground": "#292b26",
  "--color-muted": "#666960",
  "--color-muted-foreground": "#666960",
  "--color-subtle": "#85877e",
  "--color-border": "#e4e0d7",
  "--color-border-strong": "#cbc5b9",
  "--color-primary": "#9f5037",
  "--color-primary-hover": "#843f2d",
  "--color-primary-active": "#6e3325",
  "--color-primary-foreground": "#fffdf9",
} as CSSProperties;

export default async function ProductsPage({ searchParams }: Props) {
  const params = await searchParams;
  let resultsHeading = "All products";

  if (params.categoryId) {
    const categoryId = Number(params.categoryId);

    if (Number.isSafeInteger(categoryId) && categoryId > 0) {
      try {
        const categories = await getCategories();
        const selectedCategory = categories.find(
          (category) => category.active && category.id === categoryId,
        );

        if (selectedCategory) {
          resultsHeading = selectedCategory.name;
        }
      } catch {
        // Keep the generic heading when category data is unavailable.
      }
    }
  }

  return (
    <main
      className="product-listing mx-auto min-h-[60vh] max-w-[1440px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10 lg:px-12"
      style={listingTheme}
    >
      <header className="mb-9 border-b border-[var(--border)] pb-8 sm:mb-11 sm:pb-10">
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-[var(--foreground-muted)]"
        >
          <span>Shopora</span>
          <span
            aria-hidden="true"
            className="mx-2 text-[var(--foreground-subtle)]"
          >
            /
          </span>
          <span className="text-[var(--primary)]">Products</span>
        </nav>

        <div className="mt-7 grid items-end gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(300px,430px)] lg:gap-12">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
              The catalogue
            </p>
            <h1 className="font-serif text-[clamp(2.7rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.045em] text-[var(--foreground)]">
              Product catalogue
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--foreground-muted)] sm:text-base">
              Browse the catalogue, narrow the selection and compare product
              prices.
            </p>
          </div>
          <ProductSearch />
        </div>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
        <ProductFilter />

        <section aria-labelledby="listing-results-title" className="min-w-0">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
                Shopora collection
              </p>
              <h2
                id="listing-results-title"
                className="font-serif text-2xl tracking-tight text-[var(--foreground)] sm:text-[1.75rem]"
              >
                {resultsHeading}
              </h2>
            </div>
            <ProductSort />
          </div>

          <ProductList
            keyword={params.keyword}
            categoryId={params.categoryId}
            minPrice={params.minPrice}
            maxPrice={params.maxPrice}
            sort={params.sort}
            page={params.page}
          />
        </section>
      </div>
    </main>
  );
}
