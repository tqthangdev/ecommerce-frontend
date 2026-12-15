"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowLeft, Boxes, Layers } from "lucide-react";
import Link from "next/link";
import ProductVariant from "./ProductVariant";
import { Product, ProductVariant as ProductVariantType } from "@/types/product";

type Props = {
  product: Product;
};

function getMainImage(
  product: Product,
  selectedVariant?: ProductVariantType,
  selectedImage?: string,
): string {
  if (selectedImage) return selectedImage;
  if (selectedVariant?.imageUrl) return selectedVariant.imageUrl;

  const primary = product.images?.find((img) => img.primary);
  if (primary?.imageUrl) return primary.imageUrl;
  if (product.images?.[0]?.imageUrl) return product.images[0].imageUrl;
  if (product.variants?.[0]?.imageUrl) return product.variants[0].imageUrl;

  return "/images/placeholder.jpg";
}

export default function ProductDetail({ product }: Props) {
  const [selectedVariant, setSelectedVariant] = useState<
    ProductVariantType | undefined
  >(undefined);
  const [selectedImage, setSelectedImage] = useState<string | undefined>(
    undefined,
  );

  const gallery = useMemo(() => {
    const images = (product.images ?? [])
      .slice()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((image) => image.imageUrl)
      .filter(Boolean);
    const variantImages = (product.variants ?? [])
      .filter((variant) => variant.active && variant.imageUrl)
      .map((variant) => variant.imageUrl);
    return Array.from(new Set([...images, ...variantImages]));
  }, [product.images, product.variants]);

  const mainImage = getMainImage(product, selectedVariant, selectedImage);
  const handleVariantChange = useCallback(
    (variant: ProductVariantType | undefined) => {
      setSelectedVariant(variant);
      setSelectedImage(undefined);
    },
    [],
  );
  const activeVariants = (product.variants ?? []).filter((variant) =>
    variant.active
  );
  const lowestPrice = activeVariants.length
    ? Math.min(...activeVariants.map((variant) => variant.price))
    : undefined;

  return (
    <div className="mx-auto max-w-7xl">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-sm text-[var(--foreground-muted)]"
      >
        <Link
          href="/products"
          className="inline-flex items-center gap-2 transition-colors hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          All products
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-[var(--foreground)]">
          {product.name}
        </span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(380px,0.92fr)] lg:gap-14">
        <section aria-label="Product images" className="min-w-0">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden border border-[var(--border)] bg-[var(--surface-muted)] p-6 sm:p-10">
            <span className="absolute left-5 top-5 border border-[var(--border)] bg-[var(--surface)]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--foreground-muted)] backdrop-blur">
              Shopora selection
            </span>
            <img
              src={mainImage}
              alt={product.name}
              width={720}
              height={720}
              className="h-full w-full object-contain transition-transform duration-500 ease-out"
            />
          </div>

          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {gallery.map((image, index) => {
                const active = mainImage === image;
                return (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={active}
                    className={`aspect-square overflow-hidden border bg-[var(--surface)] p-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
                      active
                        ? "border-[var(--primary)] ring-2 ring-[var(--focus-ring)]"
                        : "border-[var(--border)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <img
                      src={image}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="min-w-0 lg:sticky lg:top-8">
          <div className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {product.category?.name && (
                <span className="bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
                  {product.category.name}
                </span>
              )}
              {product.brand?.name && (
                <span className="bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--foreground-muted)]">
                  {product.brand.name}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-[var(--foreground)] sm:text-4xl">
              {product.name}
            </h1>

            {product.description && (
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--foreground-muted)] sm:text-base">
                {product.description}
              </p>
            )}

            <div className="mt-6 flex items-end justify-between gap-4 border-y border-[var(--border)] py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
                  Price from
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[var(--primary)]">
                  {lowestPrice !== undefined
                    ? (
                      <>
                        {lowestPrice.toLocaleString("vi-VN")}{" "}
                        <span className="text-lg">₫</span>
                      </>
                    )
                    : "Unavailable"}
                </p>
              </div>
              <span className="mb-1 text-right text-xs font-medium text-[var(--foreground-subtle)]">
                Choose an option below for exact pricing
              </span>
            </div>

            <div className="pt-5">
              <ProductVariant
                product={product}
                onVariantChange={handleVariantChange}
                autoSelectInStock
              />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-5 text-sm text-[var(--foreground-muted)] sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <Layers
                  size={18}
                  className="shrink-0 text-[var(--primary)]"
                  aria-hidden="true"
                />
                <span>Price varies by option</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Boxes
                  size={18}
                  className="shrink-0 text-[var(--primary)]"
                  aria-hidden="true"
                />
                <span>Stock shown per variant</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
