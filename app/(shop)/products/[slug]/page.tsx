"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import ProductDetail from "@/components/product/ProductDetail";
import { productDetailQuery } from "@/lib/queries";
import { msg } from "@/lib/messages";
import { Product } from "@/types/product";
import { getErrorMessage } from "@/lib/api";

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
        className="mx-auto max-w-7xl px-4 py-8 sm:py-12"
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
      <main className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle size={25} aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
          We couldn’t load this product
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
          Something interrupted the request. Please try again in a moment.
        </p>
        <p className="mt-2 max-w-lg break-words text-xs text-slate-400">
          {error}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/products"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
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
      <main className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
          <AlertCircle size={25} aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
          {msg.productNotFound}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This product may have been removed or is no longer available.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <ProductDetail product={product} />
    </main>
  );
}
