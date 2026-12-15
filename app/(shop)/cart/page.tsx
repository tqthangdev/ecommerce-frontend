"use client";

import { type CSSProperties, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShoppingBag, Trash2 } from "lucide-react";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";
import EmptyCart from "@/components/cart/EmptyCart";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useCartStore } from "@/stores/cart.store";

const cartTheme = {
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

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [showBulkRemoveConfirm, setShowBulkRemoveConfirm] = useState(false);

  const allSelected = items.length > 0 && selected.size === items.length;
  const bulkSelectedItems = items.filter((i) => selected.has(i.variant.id));
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  function toggleAll() {
    setSelected(
      allSelected ? new Set() : new Set(items.map((i) => i.variant.id)),
    );
  }

  function toggleItem(variantId: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(variantId)) next.delete(variantId);
      else next.add(variantId);
      return next;
    });
  }

  async function handleBulkRemove() {
    setShowBulkRemoveConfirm(false);
    const ids = [...selected];
    setSelected(new Set());
    await Promise.all(ids.map((id) => removeItem(id)));
  }

  return (
    <div
      className="cart-page min-h-[60vh] bg-[var(--background)]"
      style={cartTheme}
    >
      {items.length === 0
        ? <EmptyCart />
        : (
          <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-7 sm:px-8 sm:pb-20 sm:pt-10 lg:px-12">
            <nav
              aria-label="Breadcrumb"
              className="text-xs font-medium text-[var(--foreground-muted)]"
            >
              <Link
                href="/"
                className="transition-colors hover:text-[var(--primary)]"
              >
                Shopora
              </Link>
              <span
                aria-hidden="true"
                className="mx-2 text-[var(--foreground-subtle)]"
              >
                /
              </span>
              <span className="text-[var(--primary)]">Shopping bag</span>
            </nav>

            <header className="mt-7 flex flex-wrap items-end justify-between gap-5 border-b border-[var(--border)] pb-7 sm:mt-9 sm:pb-9">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                  Your selection
                </p>
                <h1 className="font-serif text-[clamp(2.7rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.045em] text-[var(--foreground)]">
                  Shopping bag
                </h1>
                <p className="mt-3 text-sm leading-7 text-[var(--foreground-muted)] sm:text-base">
                  Review your pieces before moving on to checkout.
                </p>
              </div>

              <div className="flex items-center gap-3 pb-1 text-sm text-[var(--foreground-muted)]">
                <span className="flex h-10 w-10 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]">
                  <ShoppingBag size={18} aria-hidden="true" />
                </span>
                <span>
                  <strong className="block font-semibold text-[var(--foreground)]">
                    {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
                  </strong>
                  <span className="text-xs">In your bag</span>
                </span>
              </div>
            </header>

            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
              <section aria-labelledby="cart-items-title" className="min-w-0">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
                      Your order
                    </p>
                    <h2
                      id="cart-items-title"
                      className="mt-1 font-serif text-2xl tracking-tight text-[var(--foreground)]"
                    >
                      Cart items{" "}
                      <span className="font-sans text-sm font-normal text-[var(--foreground-muted)]">
                        ({items.length})
                      </span>
                    </h2>
                  </div>
                  <Link
                    href="/products"
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--foreground)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--primary)] hover:decoration-current"
                  >
                    Continue shopping{" "}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>

                <div className="border-y border-[var(--border)] bg-[var(--surface)]">
                  <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-4 sm:px-6">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Select all items"
                      className="h-4 w-4 cursor-pointer accent-[var(--primary)]"
                      id="allSelected"
                    />
                    <label
                      htmlFor="allSelected"
                      className="cursor-pointer select-none text-xs font-semibold uppercase tracking-[0.12em] text-[var(--foreground-muted)]"
                    >
                      Select all
                    </label>
                    <button
                      onClick={() => setShowBulkRemoveConfirm(true)}
                      disabled={selected.size === 0}
                      type="button"
                      aria-label="Remove selected items"
                      className="ml-auto inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--foreground-muted)] transition-colors hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      <span>
                        Remove selected{selected.size > 0
                          ? ` (${selected.size})`
                          : ""}
                      </span>
                    </button>
                  </div>

                  <div className="divide-y divide-[var(--border)] px-4 sm:px-6">
                    {items.map((item) => (
                      <CartItem
                        key={item.variant?.id
                          ? `${item.product.id}-${item.variant.id}`
                          : String(item.product.id)}
                        item={item}
                        selected={selected.has(item.variant.id)}
                        onToggleSelect={toggleItem}
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-4 text-xs leading-6 text-[var(--foreground-subtle)]">
                  Product availability and final totals are confirmed when your
                  order is placed.
                </p>
              </section>

              <CartSummary />
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
              <p className="text-xs text-[var(--foreground-subtle)]">
                Need another item? Explore the collection.
              </p>
              <Link
                href="/products"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:text-[var(--primary-hover)]"
              >
                Browse products <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <ConfirmDialog
              open={showBulkRemoveConfirm}
              title="Remove selected products"
              description={`Are you sure you want to remove ${bulkSelectedItems.length} item(s) from your cart?`}
              confirmText="Yes"
              cancelText="No"
              onConfirm={handleBulkRemove}
              onCancel={() => setShowBulkRemoveConfirm(false)}
            />
          </main>
        )}
    </div>
  );
}
