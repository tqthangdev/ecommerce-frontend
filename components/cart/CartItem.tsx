"use client";

import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/stores/cart.store";
import { CartItem as CartItemType } from "@/types/cart";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

type Props = {
  item: CartItemType;
  selected?: boolean;
  onToggleSelect?: (variantId: number) => void;
};

function getThumbnail(item: CartItemType): string {
  if (item.variant.imageUrl) {
    return item.variant.imageUrl;
  }

  if (item.product.imageUrl) {
    return item.product.imageUrl;
  }

  return "/images/placeholder.jpg";
}

export default function CartItem(
  { item, selected = false, onToggleSelect }: Props,
) {
  const [showConfirm, setShowConfirm] = useState(false);
  const increase = useCartStore((state) => state.increase);
  const decrease = useCartStore((state) => state.decrease);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const product = item.product;
  const price = item.variant.price;
  const thumbnail = getThumbnail(item);
  const stock = item.variant.stockQuantity;
  const hasStockLimit = stock > 0;

  function handleRemove() {
    removeItem(item.variant.id);
    setShowConfirm(false);
  }

  function handleQuantityInput(value: string) {
    const parsed = Number(value);
    if (Number.isNaN(parsed)) return;

    if (parsed < 1) {
      // Debounce-friendly: only send when the value is a real number >= 1.
      return;
    }

    setQuantity(
      item.variant.id,
      hasStockLimit ? Math.min(parsed, stock) : parsed,
    );
  }

  return (
    <>
      <article className="grid grid-cols-[auto_88px_minmax(0,1fr)] items-center gap-3 py-5 sm:grid-cols-[auto_112px_minmax(0,1fr)_auto] sm:gap-5 sm:py-6">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggleSelect?.(item.variant.id)}
          aria-label={`Select ${product.name}`}
          className="h-4 w-4 cursor-pointer accent-[var(--primary)]"
        />

        <div className="flex aspect-square w-[88px] items-center justify-center overflow-hidden bg-[var(--surface-muted)] sm:w-28">
          <img
            src={thumbnail}
            alt={product.name}
            className="h-full w-full object-contain p-2 sm:p-3"
          />
        </div>

        <div className="min-w-0 self-stretch py-0.5">
          <div className="flex h-full min-w-0 flex-col items-start">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
              Shopora selection
            </p>
            <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-6 text-[var(--foreground)] sm:text-base">
              {product.name}
            </h3>

            {(item.variant.color || item.variant.size) && (
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                {[item.variant.color, item.variant.size].filter(Boolean).join(
                  " / ",
                )}
              </p>
            )}

            <p className="mt-2 text-sm font-semibold tabular-nums text-[var(--primary)]">
              {price.toLocaleString("vi-VN")} đ
            </p>

            <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-3 pt-3 sm:hidden">
              <div className="inline-flex h-9 items-center border border-[var(--border-strong)] bg-[var(--surface)]">
                <button
                  onClick={() => decrease(item.variant.id)}
                  disabled={item.quantity <= 1}
                  type="button"
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center text-[var(--foreground-muted)] transition-colors hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  value={item.quantity}
                  onChange={(e) => handleQuantityInput(e.target.value)}
                  aria-label="Quantity"
                  className="!min-h-0 !w-9 !border-0 !rounded-none !bg-transparent !p-0 text-center text-sm font-semibold tabular-nums text-[var(--foreground)] focus:!shadow-none"
                  required
                />
                <button
                  onClick={() => increase(item.variant.id)}
                  disabled={hasStockLimit && item.quantity >= stock}
                  type="button"
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center text-[var(--foreground-muted)] transition-colors hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
              <p className="text-sm font-semibold tabular-nums text-[var(--foreground)]">
                {(price * item.quantity).toLocaleString("vi-VN")} đ
              </p>
            </div>
          </div>
        </div>

        <div className="col-start-2 col-end-4 flex items-center justify-between gap-3 sm:col-start-4 sm:col-end-auto sm:flex-col sm:items-end sm:justify-center sm:gap-4">
          <div className="hidden h-10 items-center border border-[var(--border-strong)] bg-[var(--surface)] sm:inline-flex">
            <button
              onClick={() => decrease(item.variant.id)}
              disabled={item.quantity <= 1}
              type="button"
              aria-label="Decrease quantity"
              className="flex h-10 w-9 items-center justify-center text-[var(--foreground-muted)] transition-colors hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Minus size={15} aria-hidden="true" />
            </button>
            <input
              type="text"
              inputMode="numeric"
              value={item.quantity}
              onChange={(e) => handleQuantityInput(e.target.value)}
              aria-label="Quantity"
              className="!min-h-0 !w-10 !border-0 !rounded-none !bg-transparent !p-0 text-center text-sm font-semibold tabular-nums text-[var(--foreground)] focus:!shadow-none"
              required
            />
            <button
              onClick={() => increase(item.variant.id)}
              disabled={hasStockLimit && item.quantity >= stock}
              type="button"
              aria-label="Increase quantity"
              className="flex h-10 w-9 items-center justify-center text-[var(--foreground-muted)] transition-colors hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
            <p className="hidden text-sm font-semibold tabular-nums text-[var(--foreground)] sm:block">
              {(price * item.quantity).toLocaleString("vi-VN")} đ
            </p>
            <button
              onClick={() => setShowConfirm(true)}
              type="button"
              aria-label={`Remove ${product.name}`}
              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[var(--foreground-subtle)] transition-colors hover:text-red-700"
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </article>

      <ConfirmDialog
        open={showConfirm}
        title="Remove product"
        description={`Remove "${product.name}" from cart?`}
        confirmText="Yes"
        cancelText="No"
        onConfirm={handleRemove}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
}
