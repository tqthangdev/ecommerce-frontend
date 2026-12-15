"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import ProductGrid from "@/components/product/ProductGrid";
import { getThumbnail } from "@/components/product/ProductCard";
import { productsQuery, publicCategoriesQuery } from "@/lib/queries";
import { msg } from "@/lib/messages";
import type { Product } from "@/types/product";

const homeTheme = {
  // Tailwind semantic utilities consume --color-* tokens; scope their aliases here
  // so shared ProductCard styles inherit the Home palette without changing other pages.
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
} as CSSProperties;

function getProductPrice(product: Product): number | undefined {
  if (
    typeof product.minPrice === "number" &&
    Number.isFinite(product.minPrice) &&
    product.minPrice >= 0
  ) {
    return product.minPrice;
  }

  const activePrices = (product.variants ?? [])
    .filter(
      (variant) =>
        variant.active &&
        Number.isFinite(variant.price) &&
        variant.price >= 0,
    )
    .map((variant) => variant.price);

  return activePrices.length ? Math.min(...activePrices) : undefined;
}

function formatPrice(product: Product): string | undefined {
  const price = getProductPrice(product);
  return price === undefined ? undefined : `${price.toLocaleString("vi-VN")} đ`;
}

export default function HomePage() {
  const productsQueryResult = useQuery(
    productsQuery({ page: 0, size: 9, sort: "CREATED_AT,desc" }),
  );
  const categoriesQueryResult = useQuery(publicCategoriesQuery());

  const products = productsQueryResult.data?.content ?? [];
  const spotlight = products[0];
  const spotlightImage = spotlight ? getThumbnail(spotlight) : undefined;
  const hasSpotlightImage = !!spotlightImage &&
    spotlightImage !== "/images/placeholder.jpg";
  const latestProducts = products.slice(1, 5);
  const categories = (categoriesQueryResult.data ?? [])
    .filter((category) => category.active)
    .slice(0, 6);
  const totalProducts = productsQueryResult.data?.totalElements;

  return (
    <div className="home-page" style={homeTheme}>
      <section className="bg-[#f0eee6]">
        <div
          className={`mx-auto grid min-h-[100svh] max-w-[1440px] items-center gap-8 px-6 pb-12 pt-24 sm:gap-12 sm:px-10 sm:pb-16 sm:pt-24 lg:pt-[120px] lg:pb-20 ${
            hasSpotlightImage
              ? "lg:grid-cols-[1.02fr_0.98fr] lg:gap-16"
              : "lg:grid-cols-1"
          } lg:px-16`}
        >
          <div className="max-w-2xl">
            <p className="mb-8 flex items-center gap-3 text-sm font-medium text-[#62665d]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#9f5037]" />
              Shopora <span className="text-[#aaa69b]">/</span> Online shop
            </p>

            <h1 className="max-w-[680px] font-serif text-[clamp(2.8rem,5.4vw,5rem)] leading-[1.04] tracking-[-0.045em] text-[#292b26]">
              An online shop for everyday products.
            </h1>

            <p className="mt-7 max-w-[540px] text-base leading-8 text-[#62665d] sm:text-lg">
              Browse the catalogue, compare product prices and add what you need
              to your cart.
            </p>

            {typeof totalProducts === "number" && totalProducts > 0 && (
              <p className="mt-5 text-sm font-medium text-[#55594f]">
                {totalProducts.toLocaleString("vi-VN")}{" "}
                products in the catalogue
              </p>
            )}

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href="/products"
                className="inline-flex min-h-12 items-center gap-3 bg-[var(--primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)]"
              >
                Shop all products <ArrowRight size={17} aria-hidden="true" />
              </Link>
              {latestProducts.length > 0 && (
                <Link
                  href="#latest-products"
                  className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-[#343830] underline decoration-[#b8b3a8] underline-offset-4 transition-colors hover:text-[var(--primary)] hover:decoration-current"
                >
                  View latest products
                </Link>
              )}
            </div>
          </div>

          {spotlight && hasSpotlightImage && (
            <article className="mx-auto w-full max-w-[570px]">
              <Link
                href={`/products/${spotlight.slug}`}
                className="group block"
                aria-label={`View ${spotlight.name}`}
              >
                <div className="overflow-hidden bg-[#e6e2d8]">
                  <div className="aspect-[5/4] sm:aspect-[2/1] lg:aspect-[4/3]">
                    <img
                      src={spotlightImage}
                      alt={spotlight.name}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-contain p-8 transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transform-none sm:p-12"
                    />
                  </div>
                </div>
                <div className="flex items-start justify-between gap-5 border-b border-[#d8d3c8] py-5">
                  <div className="min-w-0">
                    <p className="mb-2 text-sm text-[#77796f]">
                      From the catalogue
                    </p>
                    <h2 className="line-clamp-2 text-lg font-medium leading-7 text-[#292b26] transition-colors group-hover:text-[var(--primary)]">
                      {spotlight.name}
                    </h2>
                  </div>
                  {formatPrice(spotlight) && (
                    <p className="shrink-0 pt-6 text-sm font-semibold tabular-nums text-[#292b26]">
                      {formatPrice(spotlight)}
                    </p>
                  )}
                  <ArrowUpRight
                    className="mt-6 shrink-0 text-[#77796f] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    size={18}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </article>
          )}
        </div>
      </section>

      {categories.length > 0 && (
        <section
          className="border-b border-[#e4e0d7] bg-[#fffefa]"
          aria-labelledby="home-categories-title"
        >
          <div className="mx-auto grid max-w-[1440px] gap-7 px-6 py-10 sm:px-10 lg:grid-cols-[240px_1fr] lg:items-center lg:gap-12 lg:px-16">
            <h2
              id="home-categories-title"
              className="font-serif text-2xl tracking-tight text-[#292b26]"
            >
              Shop by category
            </h2>
            <nav aria-label="Product categories">
              <ul className="flex flex-wrap gap-x-8 gap-y-4">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/products?categoryId=${category.id}`}
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#55594f] transition-colors hover:text-[var(--primary)]"
                    >
                      {category.name}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
      )}

      {latestProducts.length > 0 && (
        <section
          id="latest-products"
          className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 sm:py-20 lg:px-16"
          aria-labelledby="latest-products-title"
        >
          <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-sm font-medium text-[var(--primary)]">
                New additions
              </p>
              <h2
                id="latest-products-title"
                className="font-serif text-3xl tracking-tight text-[#292b26] sm:text-4xl"
              >
                Recently added products
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#343830] underline decoration-[#b8b3a8] underline-offset-4 transition-colors hover:text-[var(--primary)] hover:decoration-current"
            >
              View all products <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ProductGrid products={latestProducts} />
        </section>
      )}

      {productsQueryResult.isPending && (
        <section
          className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-16"
          aria-live="polite"
        >
          <p className="text-sm text-[#666960]">Loading products…</p>
        </section>
      )}

      {productsQueryResult.isError && (
        <section
          className="mx-auto max-w-[1440px] px-6 py-12 sm:px-10 lg:px-16"
          role="status"
        >
          <p className="text-sm text-red-700">
            {productsQueryResult.error instanceof Error
              ? productsQueryResult.error.message
              : msg.loadProductsFailed}
          </p>
        </section>
      )}

      {productsQueryResult.isSuccess && products.length === 0 && (
        <section className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-16">
          <h2 className="font-serif text-2xl text-[#292b26]">
            No products in the catalogue
          </h2>
        </section>
      )}
    </div>
  );
}
