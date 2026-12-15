"use client";

import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useCartStore } from "@/stores/cart.store";

export default function CartSummary() {
  const items = useCartStore((state) => state.items);

  const total = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0,
  );

  return (
    <aside className="h-fit border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 lg:sticky lg:top-24">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
        Order overview
      </p>
      <h2 className="mt-2 font-serif text-2xl tracking-tight text-[var(--foreground)]">
        Summary
      </h2>

      <div className="mt-6 space-y-4 border-y border-[var(--border)] py-5">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-[var(--foreground-muted)]">Subtotal</span>
          <span className="font-medium tabular-nums text-[var(--foreground)]">
            {total.toLocaleString("vi-VN")} ₫
          </span>
        </div>
        <div className="flex items-start justify-between gap-4 text-sm">
          <span className="text-[var(--foreground-muted)]">Shipping</span>
          <span className="max-w-[150px] text-right text-xs leading-5 text-[var(--foreground-subtle)]">
            Calculated at checkout
          </span>
        </div>
      </div>

      <div className="flex items-end justify-between gap-4 py-5">
        <span className="text-sm font-semibold text-[var(--foreground)]">
          Total
        </span>
        <span className="text-xl font-semibold tabular-nums tracking-tight text-[var(--primary)]">
          {total.toLocaleString("vi-VN")} ₫
        </span>
      </div>

      <Link
        href="/checkout"
        className="group inline-flex min-h-12 w-full items-center justify-center gap-3 bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)]"
      >
        Proceed to checkout
        <ArrowRight
          size={17}
          aria-hidden="true"
          className="transition-transform group-hover:translate-x-1"
        />
      </Link>

      <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[var(--foreground-subtle)]">
        <LockKeyhole size={13} aria-hidden="true" />
        Secure checkout
      </p>

      <Link
        href="/products"
        className="mt-5 inline-flex min-h-10 w-full items-center justify-center text-xs font-semibold text-[var(--foreground-muted)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--primary)]"
      >
        Continue shopping
      </Link>
    </aside>
  );
}
