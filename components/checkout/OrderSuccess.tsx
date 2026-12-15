"use client";

import type { CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, ClipboardList, PackageCheck } from "lucide-react";

const successTheme = {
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
  "--success": "#47734e",
  "--success-surface": "#edf4eb",
} as CSSProperties;

export default function OrderSuccess() {
  const params = useSearchParams();
  const orderNumber = params.get("order");

  return (
    <div
      className="mx-auto max-w-5xl px-4 py-12 sm:py-16"
      style={successTheme}
    >
      <div className="mx-auto max-w-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-6 py-10 text-center sm:px-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success-surface)] text-[var(--success)]">
            <Check size={30} strokeWidth={2.5} aria-hidden="true" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--success)]">
            Order received
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight text-[var(--foreground)] sm:text-4xl">
            Thank you for your order
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--foreground-muted)]">
            Your order has been received and is being processed. You can check
            its status in your order history.
          </p>

          {orderNumber && (
            <div className="mx-auto mt-7 inline-flex max-w-full items-center gap-3 border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-left">
              <PackageCheck
                size={19}
                className="shrink-0 text-[var(--primary)]"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
                  Order number
                </span>
                <span className="mt-0.5 block break-all font-mono text-sm font-semibold text-[var(--foreground)]">
                  {orderNumber}
                </span>
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
          <Link
            href="/orders"
            className="group inline-flex min-h-12 items-center justify-center gap-2 bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
          >
            <ClipboardList size={17} aria-hidden="true" />
            View my orders
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
          <Link
            href="/products"
            className="inline-flex min-h-12 items-center justify-center border border-[var(--border-strong)] px-5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
