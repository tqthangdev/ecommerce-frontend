"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  getPromotions,
  deletePromotion,
  Promotion,
} from "@/services/admin/promotion.admin.service";
import { getErrorMessage } from "@/lib/api";
import Loading from "@/components/ui/Loading";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

function formatDate(dt: string) {
  return new Date(dt).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPromotions(await getPromotions());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // The async loader owns its loading/error state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (loading) return <Loading />;

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Promotions</h1>
        <Link
          href="/admin/promotions/create"
          className="inline-flex min-h-10 items-center justify-center rounded-control border border-primary bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          + Add Promotion
        </Link>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger/25 bg-danger-surface px-4 py-3 text-sm text-danger"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-control px-3 py-2 font-semibold text-foreground underline underline-offset-4 hover:bg-surface"
          >
            Retry
          </button>
        </div>
      ) : promotions.length === 0 ? (
        <p className="rounded-card border border-border bg-surface p-5 text-muted shadow-card sm:p-6">No promotions yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface-muted">
              <tr>
                <th scope="col" className="p-4 text-left">Name</th>
                <th scope="col" className="p-4 text-left">Discount</th>
                <th scope="col" className="p-4 text-left">Period</th>
                <th scope="col" className="p-4 text-left">Variants</th>
                <th scope="col" className="p-4 text-left">Status</th>
                <th scope="col" className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {promotions.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-surface-muted/50">
                  <td className="p-4 font-medium text-foreground">{p.name}</td>
                  <td className="whitespace-nowrap p-4 text-foreground">
                    {p.discountType === "PERCENTAGE"
                      ? `${p.discountValue}%`
                      : `${Number(p.discountValue).toLocaleString("vi-VN")} đ`}
                    {p.maxDiscountAmount != null &&
                      ` (max ${Number(p.maxDiscountAmount).toLocaleString("vi-VN")} đ)`}
                  </td>
                  <td className="whitespace-nowrap p-4 text-sm text-muted">
                    {formatDate(p.startDate)} → {formatDate(p.endDate)}
                  </td>
                  <td className="p-4 tabular-nums">{p.variantIds.length}</td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        p.active && !p.expired
                          ? "bg-success-surface text-success"
                          : "bg-surface-muted text-muted"
                      }`}
                    >
                      {p.active && !p.expired ? "Active" : p.expired ? "Expired" : "Inactive"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap p-4 text-center">
                    <Link
                      href={`/admin/promotions/${p.id}/edit`}
                      className="mr-3 font-medium text-primary hover:underline focus-visible:rounded-sm"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="font-medium text-danger hover:underline focus-visible:rounded-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Promotion"
        description={`Delete promotion "${deleteTarget?.name}"?`}
        confirmText="Delete"
        onConfirm={async () => {
          if (deleteTarget) await deletePromotion(deleteTarget.id);
          setDeleteTarget(null);
          void load();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
