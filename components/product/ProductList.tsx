"use client";

import { useQuery } from "@tanstack/react-query";
import ProductGrid from "./ProductGrid";
import ProductPagination from "./ProductPagination";
import { productsQuery } from "@/lib/queries";
import { msg } from "@/lib/messages";
import Loading from "@/components/ui/Loading";

type Props = {
  keyword?: string;
  categoryId?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
};

export default function ProductList({
  keyword,
  categoryId,
  minPrice,
  maxPrice,
  sort,
  page,
}: Props) {
  const query = useQuery(
    productsQuery({
      keyword,
      categoryId: categoryId ? Number(categoryId) : undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort,
      page: Number(page ?? 1) - 1,
      size: 12,
    }),
  );

  const data = query.data;
  const products = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const loading = query.isPending;
  const error = query.error;

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="flex justify-center py-20">
        <p className="text-red-500">
          {error?.message ?? msg.loadProductsFailed}
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed">
        <h2 className="text-xl font-semibold">No products found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Try changing your filters or search keywords.
        </p>
      </div>
    );
  }

  const resultCount = data?.totalElements;
  const resultPage = data?.page;
  const pageSize = data?.size;
  let resultStart: number | null = null;
  let resultEnd: number | null = null;

  if (
    typeof resultCount === "number" &&
    Number.isFinite(resultCount) &&
    resultCount > 0 &&
    typeof resultPage === "number" &&
    Number.isInteger(resultPage) &&
    resultPage >= 0 &&
    typeof pageSize === "number" &&
    Number.isInteger(pageSize) &&
    pageSize > 0
  ) {
    const start = resultPage * pageSize + 1;
    if (start <= resultCount) {
      resultStart = start;
      resultEnd = Math.min(start + products.length - 1, resultCount);
    }
  }

  return (
    <>
      {resultStart !== null && resultEnd !== null && (
        <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
          Showing {resultStart}–{resultEnd} of {resultCount} products
        </p>
      )}
      <ProductGrid products={products} />
      {totalPages > 1 && (
        <ProductPagination
          currentPage={Number(page ?? 1)}
          totalPages={totalPages}
        />
      )}
    </>
  );
}
