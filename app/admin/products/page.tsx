"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import ProductTable from "@/components/admin/ProductTable";
import Pagination from "@/components/ui/Pagination";
import { adminProductsQuery } from "@/lib/queries";
import { getErrorMessage } from "@/lib/api";
import Loading from "@/components/ui/Loading";

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const [page, setPage] = useState(0);
  const query = useQuery({
    ...adminProductsQuery(page, PAGE_SIZE),
    placeholderData: (previousData) => previousData,
  });
  const products = query.data?.content ?? [];
  const totalElements = query.data?.totalElements ?? 0;
  const totalPages = query.data?.totalPages ?? 0;
  const currentPage = query.isPlaceholderData
    ? page
    : (query.data?.page ?? page);

  if (query.isPending) {
    return <Loading />;
  }

  const start = totalElements === 0 ? 0 : currentPage * PAGE_SIZE + 1;
  const end = Math.min((currentPage + 1) * PAGE_SIZE, totalElements);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Products
        </h1>
        <Link
          href="/admin/products/create"
          className="inline-flex min-h-10 items-center justify-center rounded-control border border-primary bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          + Add Product
        </Link>
      </div>

      {query.error && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{getErrorMessage(query.error)}</span>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {query.isFetching && (
        <p className="mb-3 text-sm text-slate-500" role="status">
          Loading products…
        </p>
      )}

      <ProductTable products={products} />

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing {start}–{end} of {totalElements} products
        </p>
        <Pagination
          currentPage={currentPage + 1}
          totalPages={totalPages}
          onPageChange={(nextPage) => setPage(nextPage - 1)}
          disabled={query.isFetching}
        />
      </div>
    </div>
  );
}
