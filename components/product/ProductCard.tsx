import { useState } from "react";
import { Eye, ShoppingCart } from "lucide-react";
import { Product } from "@/types/product";
import ExpandableIconButton from "@/components/ui/ExpandableIconButton";
import ProductVariantModal from "./ProductVariantModal";

interface Props {
  product: Product;
}

function getThumbnailSelection(product: Product): { src: string; alt: string } {
  const primary = product.images?.find((img) => img.primary);
  if (primary?.imageUrl) {
    return {
      src: primary.imageUrl,
      alt: primary.altText?.trim() || product.name,
    };
  }

  const firstImage = product.images?.[0];
  if (firstImage?.imageUrl) {
    return {
      src: firstImage.imageUrl,
      alt: firstImage.altText?.trim() || product.name,
    };
  }

  const variantImageUrl = product.variants?.[0]?.imageUrl;
  if (variantImageUrl) {
    return { src: variantImageUrl, alt: product.name };
  }

  return { src: "/images/placeholder.jpg", alt: product.name };
}

export function getThumbnail(product: Product): string {
  return getThumbnailSelection(product).src;
}

export default function ProductCard({ product }: Props) {
  const thumbnail = getThumbnailSelection(product);
  const activePrices = (product.variants ?? [])
    .filter(
      (variant) =>
        variant.active &&
        Number.isFinite(variant.price) &&
        variant.price >= 0,
    )
    .map((variant) => variant.price);
  const variantMinPrice = activePrices.length
    ? Math.min(...activePrices)
    : undefined;
  const minPrice = typeof product.minPrice === "number" &&
      Number.isFinite(product.minPrice) &&
      product.minPrice >= 0
    ? product.minPrice
    : variantMinPrice;
  const salePrice = typeof product.salePrice === "number" &&
      Number.isFinite(product.salePrice) &&
      product.salePrice >= 0
    ? product.salePrice
    : undefined;
  const hasSale = minPrice !== undefined &&
    salePrice !== undefined &&
    salePrice < minPrice;

  const [modalOpen, setModalOpen] = useState(false);

  return (
    <article className="group/card flex h-full min-w-0 flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg motion-reduce:transform-none">
      <div className="relative block aspect-square overflow-hidden bg-surface-muted p-5">
        <img
          src={thumbnail.src}
          alt={thumbnail.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain transition-transform duration-300 group-hover/card:scale-[1.03] motion-reduce:transform-none"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = "/images/placeholder.jpg";
            event.currentTarget.alt = product.name;
          }}
        />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 min-h-4">
          {product.category?.name && (
            <p className="truncate text-xs font-medium text-muted-foreground">
              {product.category.name}
            </p>
          )}
        </div>

        <h2
          className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-foreground"
          title={product.name}
        >
          {product.name}
        </h2>

        <div className="mt-3 min-h-12">
          {hasSale
            ? (
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-xs text-muted-foreground line-through">
                  {minPrice.toLocaleString("vi-VN")} đ
                </span>
                <span className="text-lg font-bold leading-6 text-primary">
                  {salePrice.toLocaleString("vi-VN")} đ
                </span>
              </div>
            )
            : minPrice !== undefined
            ? (
              <span className="text-lg font-bold leading-6 text-primary">
                {minPrice.toLocaleString("vi-VN")} đ
              </span>
            )
            : (
              <span className="text-sm font-medium text-muted-foreground">
                Contact for price
              </span>
            )}
        </div>

        <div className="mt-auto flex items-center gap-2 border-t border-border pt-4">
          <ExpandableIconButton
            icon={<ShoppingCart size={18} />}
            label="Add cart"
            aria-label={`Add ${product.name} to cart`}
            expandedWidthClass="hover:w-28"
            onClick={() => setModalOpen(true)}
          />
          <ExpandableIconButton
            as="link"
            href={`/products/${product.slug}`}
            title="View product"
            aria-label={`View ${product.name}`}
            icon={<Eye size={18} />}
            label="View"
            expandedWidthClass="hover:w-22"
            className="border border-border"
          />
        </div>
      </div>

      <ProductVariantModal
        product={product}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={() => setModalOpen(false)}
      />
    </article>
  );
}
