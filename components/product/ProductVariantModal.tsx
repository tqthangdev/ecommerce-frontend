"use client";

import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import { Product, ProductVariant } from "@/types/product";
import ProductVariantPicker from "./ProductVariant";

const modalTheme = {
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
  "--primary-foreground": "#fffdf9",
  "--focus-ring": "rgb(159 80 55 / 30%)",
} as CSSProperties;

type Props = {
  product: Product;
  open: boolean;
  onClose: () => void;
  onConfirm: (variant: ProductVariant) => void;
};

export default function ProductVariantModal({
  product,
  open,
  onClose,
  onConfirm,
}: Props) {
  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        style={modalTheme}
        role="dialog"
        aria-modal="true"
        aria-label={`Choose options for ${product.name}`}
        className="my-auto w-full max-w-lg border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--foreground)] shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="truncate font-serif text-xl font-semibold tracking-tight text-[var(--foreground)]">
              {product.name}
            </h2>
            <p className="mt-1 text-sm text-[var(--foreground-muted)]">
              Select color, variant and quantity
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close variant selector"
            className="grid h-9 w-9 shrink-0 place-items-center border border-[var(--border)] text-lg text-[var(--foreground-muted)] transition hover:border-[var(--primary)] hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            ×
          </button>
        </div>

        <ProductVariantPicker
          product={product}
          autoSelectInStock
          onAdded={(variant) => {
            onConfirm(variant);
            onClose();
          }}
        />
      </div>
    </div>,
    document.body,
  );
}
