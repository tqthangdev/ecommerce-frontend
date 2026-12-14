"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProductTable from "@/components/admin/ProductTable";
import Pagination from "@/components/ui/Pagination";
import { getProducts } from "@/services/admin/product.admin.service";
import { Product } from "@/types/product";
import { PageResponse } from "@/types/api";
import { getErrorMessage } from "@/lib/api";
import Loading from "@/components/ui/Loading";

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PageResponse<Product> | null>(
    null,
  );
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (requestedPage: number) => {
    setLoading(true);
    setError("");

    try {
      let result = await getProducts(requestedPage, PAGE_SIZE);
      const lastPage = Math.max(0, result.totalPages - 1);

      // A deletion can make the current page disappear; move back to the last valid page.
      if (requestedPage > lastPage) {
        if (result.totalPages === 0) {
          setPage(0);
          setProducts([]);
          setPagination(result);
          return;
        }

        result = await getProducts(lastPage, PAGE_SIZE);
      }

      setProducts(result.content);
      setPagination(result);
      setPage(result.page);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(0);
  }, [load]);

  const handleDeleted = useCallback(() => load(page), [load, page]);

  if (loading && !pagination) {
    return <Loading />;
  }

  const totalElements = pagination?.totalElements ?? 0;
  const totalPages = pagination?.totalPages ?? 0;
  const start = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const end = Math.min((page + 1) * PAGE_SIZE, totalElements);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Products
        </h1>
        <Link
          href="/admin/products/create"
          className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          + Add Product
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load(page)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading && pagination && (
        <p className="mb-3 text-sm text-slate-500" role="status">
          Loading products…
        </p>
      )}

      <ProductTable products={products} onDeleted={handleDeleted} />

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing {start}–{end} of {totalElements} products
        </p>
        <Pagination
          currentPage={page + 1}
          totalPages={totalPages}
          onPageChange={(nextPage) => void load(nextPage - 1)}
          disabled={loading}
        />
      </div>
    </div>
  );
}
