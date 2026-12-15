import type { CSSProperties } from "react";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import BackButton from "@/components/ui/BackButton";
import { LockKeyhole, PackageCheck, Truck } from "lucide-react";

const checkoutTheme = {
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
  "--success": "#47734e",
  "--success-surface": "#edf4eb",
  "--danger": "#b84b3d",
  "--danger-surface": "#f9eeeb",
  "--info-surface": "#f5eee8",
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

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12" style={checkoutTheme}>
      <div className="mb-8 flex flex-col gap-5 border-b border-[var(--border)] pb-7">
        <div>
          <BackButton label="Back to Cart" path="/cart" className="mb-6" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
            Secure checkout
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight text-[var(--foreground)] sm:text-4xl">
            Complete your order
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--foreground-muted)]">
            Add your delivery details, review the complete order, then place it
            when everything is correct.
          </p>
        </div>
      </div>

      <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <PackageCheck
            size={18}
            className="text-[var(--primary)]"
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-[var(--foreground-muted)]">
            Review your items
          </span>
        </div>
        <div className="flex items-center gap-3 border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <Truck
            size={18}
            className="text-[var(--primary)]"
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-[var(--foreground-muted)]">
            Choose delivery address
          </span>
        </div>
        <div className="flex items-center gap-3 border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <LockKeyhole
            size={18}
            className="text-[var(--primary)]"
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-[var(--foreground-muted)]">
            Protected checkout
          </span>
        </div>
      </div>

      <CheckoutForm />
    </div>
  );
}
