"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  cancelOrder as cancelOrderApi,
  getOrderById,
} from "@/services/order.service";
import { getErrorMessage } from "@/lib/api";
import { msg } from "@/lib/messages";
import { Order } from "@/types/order";
import Loading from "@/components/ui/Loading";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const orderTheme = {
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
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  CONFIRMED: "border-sky-200 bg-sky-50 text-sky-800",
  PROCESSING: "border-violet-200 bg-violet-50 text-violet-800",
  SHIPPING: "border-indigo-200 bg-indigo-50 text-indigo-800",
  DELIVERED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  CANCELLED: "border-stone-200 bg-stone-100 text-stone-600",
  RETURNED: "border-rose-200 bg-rose-50 text-rose-800",
};

const PAYMENT_STYLES: Record<string, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  UNPAID: "border-amber-200 bg-amber-50 text-amber-800",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-800",
  FAILED: "border-rose-200 bg-rose-50 text-rose-800",
  RETURNED: "border-orange-200 bg-orange-50 text-orange-800",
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

function humanize(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

export default function OrderDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const isValidId = Number.isInteger(id) && id > 0;

  const [order, setOrder] = useState<Order | null>(null);
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!isValidId) return;

    getOrderById(id)
      .then((result) => {
        if (
          !result?.id || !result.shippingAddress || !Array.isArray(result.items)
        ) {
          throw new Error(msg.loadOrderFailed);
        }
        if (active) {
          setOrder(result);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setOrder(null);
          setError(getErrorMessage(err) || msg.loadOrderFailed);
        }
      })
      .finally(() => {
        if (active) setLoadedId(id);
      });

    return () => {
      active = false;
    };
  }, [id, isValidId]);

  async function handleCancel() {
    setCancelling(true);
    setError("");
    try {
      const updated = await cancelOrderApi(id);
      if (
        !updated?.id || !updated.shippingAddress ||
        !Array.isArray(updated.items)
      ) {
        throw new Error(msg.loadOrderFailed);
      }
      setOrder(updated);
      setShowCancelDialog(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  if (isValidId && loadedId !== id) return <Loading />;

  if (!isValidId || (error && !order)) {
    return (
      <div
        style={orderTheme}
        className="min-h-[65vh] bg-[var(--background)] px-5 py-16 text-[var(--foreground)]"
      >
        <div className="mx-auto max-w-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
          <Package
            size={30}
            className="mx-auto text-[var(--foreground-subtle)]"
            aria-hidden="true"
          />
          <h1 className="mt-5 font-serif text-3xl">
            We couldn’t load this order
          </h1>
          <p
            role="alert"
            className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]"
          >
            {!isValidId ? msg.orderNotFound : error}
          </p>
          <Link
            href="/orders"
            className="mt-7 inline-flex min-h-11 items-center gap-2 bg-[var(--primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
          >
            <ArrowLeft size={16} aria-hidden="true" />Back to orders
          </Link>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const statusStyle = STATUS_STYLES[order.status] ??
    "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground-muted)]";
  const paymentStyle = PAYMENT_STYLES[order.paymentStatus] ??
    "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground-muted)]";

  return (
    <div
      style={orderTheme}
      className="min-h-[65vh] bg-[var(--background)] text-[var(--foreground)]"
    >
      <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:px-12">
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-[var(--foreground-muted)]"
        >
          <Link href="/" className="hover:text-[var(--primary)]">Shopora</Link>
          <span
            aria-hidden="true"
            className="mx-2 text-[var(--foreground-subtle)]"
          >
            /
          </span>
          <Link href="/orders" className="hover:text-[var(--primary)]">
            My orders
          </Link>
          <span
            aria-hidden="true"
            className="mx-2 text-[var(--foreground-subtle)]"
          >
            /
          </span>
          <span className="text-[var(--primary)]">Order details</span>
        </nav>

        <header className="mt-7 flex flex-wrap items-start justify-between gap-5 border-b border-[var(--border)] pb-7 sm:mt-9 sm:pb-9">
          <div>
            <Link
              href="/orders"
              className="mb-5 inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--foreground-muted)] transition-colors hover:text-[var(--primary)]"
            >
              <ArrowLeft size={15} aria-hidden="true" />Back to orders
            </Link>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
              Order details
            </p>
            <h1 className="font-serif text-[clamp(2rem,4vw,3.25rem)] leading-tight tracking-[-0.04em]">
              #{order.orderNumber}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-xs text-[var(--foreground-muted)]">
              <CalendarDays size={14} aria-hidden="true" />Placed{" "}
              {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span
              className={`inline-flex items-center border px-3 py-1.5 text-xs font-semibold ${statusStyle}`}
            >
              {humanize(order.status)}
            </span>
            <span
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-medium ${paymentStyle}`}
            >
              <ShieldCheck size={13} aria-hidden="true" />Payment{" "}
              {humanize(order.paymentStatus)}
            </span>
            {order.cancellable && (
              <button
                type="button"
                onClick={() => setShowCancelDialog(true)}
                className="mt-2 min-h-10 border border-red-200 bg-[var(--surface)] px-4 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
              >
                Cancel order
              </button>
            )}
          </div>
        </header>

        {error && (
          <p
            role="alert"
            className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-6">
            <section
              className="border border-[var(--border)] bg-[var(--surface)]"
              aria-labelledby="order-items-title"
            >
              <div className="border-b border-[var(--border)] px-5 py-5 sm:px-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
                  In this order
                </p>
                <h2
                  id="order-items-title"
                  className="mt-1 font-serif text-2xl tracking-tight"
                >
                  Items{" "}
                  <span className="font-sans text-sm font-normal text-[var(--foreground-muted)]">
                    ({order.items.length})
                  </span>
                </h2>
              </div>
              <div className="divide-y divide-[var(--border)] px-5 sm:px-7">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-4 py-5 sm:gap-5">
                    <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden bg-[var(--surface-muted)] sm:h-24 sm:w-24">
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
                            size={22}
                            className="text-[var(--foreground-subtle)]"
                            aria-hidden="true"
                          />
                        )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      <p className="font-medium leading-6">
                        {item.productName}
                      </p>
                      {(item.variantColor || item.variantSize) && (
                        <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                          {[item.variantColor, item.variantSize].filter(Boolean)
                            .join(" / ")}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-[var(--foreground-muted)]">
                        Qty {item.quantity} · {formatPrice(item.effectivePrice)}
                      </p>
                    </div>
                    <p className="shrink-0 pt-1 text-sm font-semibold tabular-nums">
                      {formatPrice(item.subtotal)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[var(--primary)]">
                  <MapPin size={17} aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-[var(--foreground)]">
                    Delivery address
                  </h2>
                </div>
                <p className="mt-4 text-sm font-semibold">
                  {order.shippingAddress.recipientName}
                </p>
                <p className="mt-1 text-sm text-[var(--foreground-muted)]">
                  {order.shippingAddress.phone}
                </p>
                <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
                  {order.shippingAddress.fullAddress}
                </p>
              </div>
              <div className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[var(--primary)]">
                  <CreditCard size={17} aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-[var(--foreground)]">
                    Payment details
                  </h2>
                </div>
                <div className="mt-4 flex justify-between gap-3 text-sm">
                  <span className="text-[var(--foreground-muted)]">Method</span>
                  <span className="text-right font-medium">
                    {order.paymentMethod}
                  </span>
                </div>
                {order.paymentReference && (
                  <div className="mt-3 flex justify-between gap-3 text-sm">
                    <span className="text-[var(--foreground-muted)]">
                      Reference
                    </span>
                    <span className="max-w-[60%] break-all text-right font-mono text-xs">
                      {order.paymentReference}
                    </span>
                  </div>
                )}
                <div className="mt-3 flex justify-between gap-3 text-sm">
                  <span className="text-[var(--foreground-muted)]">
                    Payment status
                  </span>
                  <span className="text-right font-medium">
                    {humanize(order.paymentStatus)}
                  </span>
                </div>
              </div>
            </section>

            {order.notes && (
              <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <h2 className="text-sm font-semibold">Order notes</h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--foreground-muted)]">
                  {order.notes}
                </p>
              </section>
            )}
          </div>

          <aside
            className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 lg:sticky lg:top-24"
            aria-labelledby="order-summary-title"
          >
            <div className="flex items-center gap-2 text-[var(--primary)]">
              <Truck size={17} aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">
                Order overview
              </p>
            </div>
            <h2
              id="order-summary-title"
              className="mt-2 font-serif text-2xl tracking-tight"
            >
              Summary
            </h2>
            <div className="mt-6 space-y-4 border-b border-[var(--border)] pb-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--foreground-muted)]">Subtotal</span>
                <span className="font-medium tabular-nums">
                  {formatPrice(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--foreground-muted)]">Shipping</span>
                <span className="font-medium tabular-nums">
                  {order.shippingFee === 0
                    ? "Free"
                    : formatPrice(order.shippingFee)}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between gap-4 text-emerald-700">
                  <span>
                    Discount{order.couponCode ? ` (${order.couponCode})` : ""}
                  </span>
                  <span className="font-medium tabular-nums">
                    −{formatPrice(order.discountAmount)}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-end justify-between gap-4 pt-5">
              <span className="text-sm font-semibold">Total paid</span>
              <span className="font-serif text-2xl font-semibold tabular-nums">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
            <p className="mt-5 flex items-center gap-2 border-t border-[var(--border)] pt-5 text-xs leading-5 text-[var(--foreground-subtle)]">
              <CheckCircle2
                size={15}
                aria-hidden="true"
                className="shrink-0"
              />Order information reflects the latest status available.
            </p>
          </aside>
        </div>

        <ConfirmDialog
          open={showCancelDialog}
          title="Cancel this order?"
          description={`Are you sure you want to cancel order #${order.orderNumber}? This action cannot be undone.`}
          confirmText="Yes, cancel order"
          cancelText="Keep order"
          loading={cancelling}
          onConfirm={handleCancel}
          onCancel={() => setShowCancelDialog(false)}
        />
      </div>
    </div>
  );
}
