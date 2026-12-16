"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import CategoryTable from "@/components/admin/CategoryTable";
import { adminCategoriesQuery } from "@/lib/queries";
import { getErrorMessage } from "@/lib/api";
import Loading from "@/components/ui/Loading";

export default function AdminCategoriesPage() {
  const query = useQuery(adminCategoriesQuery());

  if (query.isPending) {
    return <Loading />;
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Categories
        </h1>
        <Link
          href="/admin/categories/create"
          className="inline-flex min-h-10 items-center justify-center rounded-control border border-primary bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          + Add Category
        </Link>
      </div>

      {query.error
        ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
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
        )
        : (
          <>
            {query.isFetching && (
              <p className="mb-3 text-sm text-slate-500" role="status">
                Refreshing categories…
              </p>
            )}
            <CategoryTable categories={query.data ?? []} />
          </>
        )}
    </div>
  );
}
