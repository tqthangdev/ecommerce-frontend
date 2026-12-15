"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import ProductDetail from "@/components/product/ProductDetail";
import { productDetailQuery } from "@/lib/queries";
import { msg } from "@/lib/messages";
import type { CSSProperties } from "react";
import { Product } from "@/types/product";
import { getErrorMessage } from "@/lib/api";

const productDetailTheme = {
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

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("response" in error)) {
    return false;
  }
  const response = error.response;
  return !!response && typeof response === "object" && "status" in response &&
    response.status === 404;
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const query = useQuery(productDetailQuery(slug));
  const product = query.data as Product | undefined;
  const loading = query.isPending;
  const notFound = isNotFoundError(query.error);
  const error = query.error && !notFound ? getErrorMessage(query.error) : "";

  if (loading) {
    return (
      <main
        style={productDetailTheme}
        className="mx-auto max-w-7xl bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:py-12"
        aria-busy="true"
        aria-label="Loading product"
      >
        <div className="mb-6 h-4 w-36 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-[1.75rem] bg-slate-100" />
          <div className="space-y-5 rounded-[1.75rem] border border-slate-100 p-6 sm:p-8">
            <div className="h-6 w-32 animate-pulse rounded-full bg-slate-100" />
            <div className="h-10 w-4/5 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main
        style={productDetailTheme}
        className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center bg-[var(--background)] px-4 py-16 text-center text-[var(--foreground)]"
      >
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle size={25} aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-serif text-2xl tracking-tight text-[var(--foreground)]">
          We couldn’t load this product
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-6 text-[var(--foreground-muted)]">
          Something interrupted the request. Please try again in a moment.
        </p>
        <p className="mt-2 max-w-lg break-words text-xs text-[var(--foreground-subtle)]">
          {error}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex min-h-11 items-center gap-2 bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/products"
            className="inline-flex min-h-11 items-center gap-2 border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Browse products
          </Link>
        </div>
      </main>
    );
  }

  if (notFound || !product) {
    return (
      <main
        style={productDetailTheme}
        className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center bg-[var(--background)] px-4 py-16 text-center text-[var(--foreground)]"
      >
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
          <AlertCircle size={25} aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-serif text-2xl tracking-tight text-[var(--foreground)]">
          {msg.productNotFound}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This product may have been removed or is no longer available.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-11 items-center gap-2 bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <main
      style={productDetailTheme}
      className="mx-auto max-w-7xl bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:py-12"
    >
      <ProductDetail product={product} />
    </main>
  );
}
