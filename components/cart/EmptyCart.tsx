import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

export default function EmptyCart() {
  return (
    <section className="mx-auto flex min-h-[62vh] max-w-[1440px] flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-12 self-start text-xs font-medium text-[var(--foreground-muted)]"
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

      <div className="flex h-20 w-20 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]">
        <ShoppingBag size={30} strokeWidth={1.4} aria-hidden="true" />
      </div>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
        A little room for something lovely
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight text-[var(--foreground)] sm:text-5xl">
        Your bag is empty
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-[var(--foreground-muted)] sm:text-base">
        Nothing has found its way here just yet. Take a look through the
        collection and find something you need.
      </p>
      <Link
        href="/products"
        className="group mt-8 inline-flex min-h-12 items-center gap-3 bg-[var(--primary)] px-6 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
      >
        Explore the collection
        <ArrowRight
          size={17}
          aria-hidden="true"
          className="transition-transform group-hover:translate-x-1"
        />
      </Link>
    </section>
  );
}
