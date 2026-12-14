"use client";

import { useState } from "react";
import ProductVariant from "./ProductVariant";
import { Product, ProductVariant as ProductVariantType } from "@/types/product";
import BackButton from "@/components/ui/BackButton";

type Props = {
  product: Product;
};

function getMainImage(
  product: Product,
  selectedVariant?: ProductVariantType
): string {
  if (selectedVariant?.imageUrl) return selectedVariant.imageUrl;

  const primary = product.images?.find((img) => img.primary);

  if (primary?.imageUrl) return primary.imageUrl;

  if (product.images?.[0]?.imageUrl) return product.images[0].imageUrl;

  return "/images/placeholder.jpg";
}

export default function ProductDetail({ product }: Props) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantType | undefined>(undefined);

  const mainImage = getMainImage(product, selectedVariant);

  return (
    <>
      <BackButton className="mb-3" label="Back" path="/products" />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <img
            src={mainImage}
            alt={product.name}
            width={500}
            height={500}
            className="max-h-full max-w-full rounded-lg object-contain"
          />
        </div>

        <div className="flex flex-col justify-center space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {product.name}
          </h1>

          <div className="flex flex-wrap gap-2">
            {product.category?.name && (
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {product.category.name}
              </span>
            )}

            {product.brand?.name && (
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                {product.brand.name}
              </span>
            )}
          </div>

          <p className="leading-7 text-slate-600">
            {product.description}
          </p>

          <div className="border-t pt-4">
            <ProductVariant
              product={product}
              selectedVariant={selectedVariant}
              onVariantChange={setSelectedVariant}
              autoSelectInStock
            />
          </div>
        </div>
      </div>
    </>
  );
}