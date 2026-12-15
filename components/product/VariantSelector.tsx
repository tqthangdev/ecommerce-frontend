"use client";

import { ProductVariant } from "@/types/product";

const NO_COLOR = "__no_color__";

type Props = {
  variants: ProductVariant[];
  selectedColor: string;
  selectedSize: string;
  onColorChange: (color: string) => void;
  onSizeChange: (size: string) => void;
};

function uniqueValues(
  items: ProductVariant[],
  key: keyof ProductVariant,
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of items) {
    const raw = item[key];
    const value = raw == null ? "" : String(raw).trim();

    if (value && !seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }

  return result;
}

export default function VariantSelector({
  variants,
  selectedColor,
  selectedSize,
  onColorChange,
  onSizeChange,
}: Props) {
  const colors = uniqueValues(variants, "color");
  const hasUnspecifiedColor = variants.some(
    (variant) => !String(variant.color ?? "").trim(),
  );
  const sizes = uniqueValues(
    variants.filter((variant) =>
      String(variant.color ?? "").trim() === selectedColor
    ),
    "size",
  ).sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    return Number.isNaN(na) || Number.isNaN(nb) ? a.localeCompare(b) : na - nb;
  });

  return (
    <div className="space-y-5">
      {(colors.length > 0 || hasUnspecifiedColor) && (
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold text-[var(--foreground)]">
            Color
            {selectedColor && (
              <span className="ml-2 font-normal text-[var(--foreground-muted)]">
                {selectedColor}
              </span>
            )}
            {!selectedColor && hasUnspecifiedColor && (
              <span className="ml-2 font-normal text-[var(--foreground-muted)]">
                Standard
              </span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {hasUnspecifiedColor && (
              <button
                key={NO_COLOR}
                type="button"
                onClick={() => onColorChange(NO_COLOR)}
                aria-pressed={!selectedColor}
                className={`min-h-10 rounded-xl border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
                  !selectedColor
                    ? "border-[var(--primary)] bg-[var(--surface-muted)] text-[var(--primary)] ring-1 ring-[var(--primary)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                }`}
              >
                Standard
              </button>
            )}
            {colors.map((color) => {
              const selected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onColorChange(color)}
                  aria-pressed={selected}
                  className={`min-h-10 rounded-xl border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
                    selected
                      ? "border-[var(--primary)] bg-[var(--surface-muted)] text-[var(--primary)] ring-1 ring-[var(--primary)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold text-[var(--foreground)]">
            Variant
            {selectedSize && (
              <span className="ml-2 font-normal text-[var(--foreground-muted)]">
                {selectedSize}
              </span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const matchingVariants = variants.filter(
                (item) =>
                  String(item.color ?? "").trim() === selectedColor &&
                  String(item.size ?? "").trim() === size,
              );
              const variant = matchingVariants.find((item) =>
                item.stockQuantity > 0
              ) ?? matchingVariants[0];
              const disabled = !variant || variant.stockQuantity <= 0;
              const selected = selectedSize === size;

              return (
                <button
                  key={size}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSizeChange(size)}
                  aria-pressed={selected}
                  className={`min-h-10 min-w-12 rounded-xl border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 ${
                    selected
                      ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                      : disabled
                      ? "cursor-not-allowed border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground-subtle)] line-through"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
