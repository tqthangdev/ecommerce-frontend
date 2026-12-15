"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Package,
  ShoppingBag,
} from "lucide-react";
import { getOrders } from "@/services/order.service";
import { getErrorMessage } from "@/lib/api";
import { Order } from "@/types/order";
import { PageResponse } from "@/types/api";
import { useAuthStore } from "@/stores/auth.store";

const ordersTheme = {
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
} as React.CSSProperties;

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  CONFIRMED: "bg-sky-50 text-sky-800 border-sky-200",
  PROCESSING: "bg-violet-50 text-violet-800 border-violet-200",
  SHIPPING: "bg-indigo-50 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-stone-100 text-stone-600 border-stone-200",
  RETURNED: "bg-rose-50 text-rose-800 border-rose-200",
};

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPrice(value: number) {
  return `${value.toLocaleString("vi-VN")} đ`;
}

function statusLabel(status: string) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export default function OrdersPage() {
  const hasSession = useAuthStore((state) => state.hasSession);
  const [data, setData] = useState<PageResponse<Order> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!hasSession) return;

    let active = true;
    getOrders(page, 10)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasSession, page, reloadToken]);

  const orders = data?.content ?? [];

  return (
    <div
      style={ordersTheme}
      className="min-h-[65vh] bg-[var(--background)] text-[var(--foreground)]"
    >
      <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:px-12">
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-[var(--foreground-muted)]"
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
          <span className="text-[var(--primary)]">My orders</span>
        </nav>

        <header className="mt-7 flex flex-wrap items-end justify-between gap-5 border-b border-[var(--border)] pb-7 sm:mt-9 sm:pb-9">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
              Your account
            </p>
            <h1 className="font-serif text-[clamp(2.7rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">
              My orders
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--foreground-muted)] sm:text-base">
              A record of your Shopora purchases, all in one place.
            </p>
          </div>
          <div className="flex items-center gap-3 pb-1 text-sm text-[var(--foreground-muted)]">
            <span className="grid h-10 w-10 place-items-center border border-[var(--border)] bg-[var(--surface)] text-[var(--primary)]">
              <Package size={18} aria-hidden="true" />
            </span>
            <span>
              <strong className="block font-semibold text-[var(--foreground)]">
                {data?.totalElements ?? "—"} orders
              </strong>
              <span className="text-xs">Order history</span>
            </span>
          </div>
        </header>

        {!hasSession
          ? (
            <section className="mt-8 border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center sm:py-20">
              <span className="mx-auto grid h-14 w-14 place-items-center border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--primary)]">
                <Package size={23} aria-hidden="true" />
              </span>
              <h2 className="mt-6 font-serif text-3xl tracking-tight">
                Sign in to view your orders
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[var(--foreground-muted)]">
                Your order history is available after you sign in to your
                Shopora account.
              </p>
              <Link
                href="/login?from=%2Forders"
                className="mt-7 inline-flex min-h-12 items-center gap-3 bg-[var(--primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
              >
                Sign in <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          )
          : (
            <>
              {error && (
                <div
                  role="alert"
                  className="mt-7 flex flex-wrap items-center justify-between gap-4 border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
                >
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => setReloadToken((current) => current + 1)}
                    className="font-semibold underline underline-offset-4"
                  >
                    Try again
                  </button>
                </div>
              )}

              {loading
                ? (
                  <section
                    className="mt-8 space-y-3"
                    aria-label="Loading orders"
                    aria-live="polite"
                  >
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="animate-pulse border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                      >
                        <div className="h-4 w-40 bg-[var(--surface-muted)]" />
                        <div className="mt-5 h-3 w-56 bg-[var(--surface-muted)]" />
                        <div className="mt-6 h-12 w-full bg-[var(--surface-muted)]" />
                      </div>
                    ))}
                    <span className="sr-only">Loading orders…</span>
                  </section>
                )
                : orders.length === 0
                ? (
                  <section
                    className="mt-8 border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center sm:py-20"
                    aria-labelledby="empty-orders-title"
                  >
                    <span className="mx-auto grid h-14 w-14 place-items-center border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--primary)]">
                      <ShoppingBag size={23} aria-hidden="true" />
                    </span>
                    <h2
                      id="empty-orders-title"
                      className="mt-6 font-serif text-3xl tracking-tight"
                    >
                      No orders just yet
                    </h2>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[var(--foreground-muted)]">
                      When you place an order, its details and delivery progress
                      will appear here.
                    </p>
                    <Link
                      href="/products"
                      className="mt-7 inline-flex min-h-12 items-center gap-3 bg-[var(--primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
                    >
                      Explore the collection{" "}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </section>
                )
                : (
                  <>
                    <section
                      className="mt-8 space-y-3"
                      aria-label="Order history"
                    >
                      {orders.map((order) => (
                        <Link
                          key={order.id}
                          href={`/orders/${order.id}`}
                          className="group block border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)] sm:p-6"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="font-mono text-sm font-semibold tracking-tight text-[var(--foreground)]">
                                #{order.orderNumber}
                              </p>
                              <p className="mt-2 flex items-center gap-2 text-xs text-[var(--foreground-muted)]">
                                <CalendarDays size={14} aria-hidden="true" />
                                {formatDate(order.createdAt)}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span
                                className={`border px-3 py-1.5 text-xs font-semibold ${
                                  STATUS_STYLES[order.status] ??
                                    "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground-muted)]"
                                }`}
                              >
                                {statusLabel(order.status)}
                              </span>
                              <span className="hidden text-sm font-semibold tabular-nums sm:block">
                                {formatPrice(order.totalAmount)}
                              </span>
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
                            <div className="flex min-w-0 items-center gap-2">
                              <div className="flex -space-x-2">
                                {order.items.slice(0, 4).map((item) => (
                                  <span
                                    key={item.id}
                                    className="grid h-11 w-11 overflow-hidden border-2 border-[var(--surface)] bg-[var(--surface-muted)]"
                                  >
                                    {item.productImageUrl
                                      ? (
                                        <img
                                          src={item.productImageUrl}
                                          alt={item.productName}
                                          className="h-full w-full object-cover"
                                        />
                                      )
                                      : (
                                        <Package
                                          size={16}
                                          className="m-auto text-[var(--foreground-subtle)]"
                                          aria-hidden="true"
                                        />
                                      )}
                                  </span>
                                ))}
                              </div>
                              <span className="ml-2 text-xs text-[var(--foreground-muted)]">
                                {order.items.length}{" "}
                                {order.items.length === 1 ? "item" : "items"}
                              </span>
                            </div>
                            <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
                              <span className="text-sm font-semibold tabular-nums sm:hidden">
                                {formatPrice(order.totalAmount)}
                              </span>
                              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--primary)] group-hover:text-[var(--primary-hover)]">
                                View order{" "}
                                <ArrowRight
                                  size={15}
                                  aria-hidden="true"
                                  className="transition-transform group-hover:translate-x-1"
                                />
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </section>

                    {data && data.totalPages > 1 && (
                      <nav
                        aria-label="Order history pages"
                        className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6"
                      >
                        <p className="text-xs text-[var(--foreground-muted)]">
                          Page {data.page + 1} of {data.totalPages}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPage((current) => Math.max(0, current - 1))}
                            disabled={data.first || loading}
                            className="inline-flex min-h-10 items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium transition-colors hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ChevronLeft size={16} aria-hidden="true" />Previous
                          </button>
                          <button
                            type="button"
                            onClick={() => setPage((current) => current + 1)}
                            disabled={data.last || loading}
                            className="inline-flex min-h-10 items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium transition-colors hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Next<ChevronRight size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </nav>
                    )}
                  </>
                )}
            </>
          )}
      </div>
    </div>
  );
}
