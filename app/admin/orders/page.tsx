"use client";

import { useEffect, useState, useRef } from "react";
import { getAdminOrders, updateOrderStatus } from "@/services/admin/order.admin.service";
import { Order, OrderStatus } from "@/types/order";
import { PageResponse } from "@/types/api";
import { getErrorMessage } from "@/lib/api";
import { msg } from "@/lib/messages";
import Loading from "@/components/ui/Loading";
import Pagination from "@/components/ui/Pagination";
import Link from "next/link";

const STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPING"],
  SHIPPING: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  RETURNED: [],
};
const ALL_STATUSES = Object.keys(STATUS_TRANSITIONS);
const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-purple-100 text-purple-800",
  SHIPPING: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-200 text-gray-500",
  RETURNED: "bg-red-100 text-red-800",
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminOrdersPage() {
  const [data, setData] = useState<PageResponse<Order> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      setDebouncedKeyword(keyword.length >= 2 ? keyword : "");
      setPage(0);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [keyword]);

  useEffect(() => {
    const controller = new AbortController();

    getAdminOrders(
      page,
      10,
      statusFilter || undefined,
      debouncedKeyword || undefined,
      controller.signal
    )
      .then(setData)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") {
          return;
        }

        setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [page, statusFilter, debouncedKeyword]);

  async function handleStatusChange(
    orderId: number,
    previousStatus: OrderStatus,
    newStatus: OrderStatus
  ) {
    setUpdatingId(orderId);
    setError("");

    try {
      const updated = await updateOrderStatus(
        orderId,
        newStatus
      );

      setData((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          content: prev.content.map((o) =>
            o.id === orderId ? updated : o
          ),
        };
      });
    } catch (err) {
      setError(getErrorMessage(err));

      setData((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          content: prev.content.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: previousStatus,
                }
              : o
          ),
        };
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Orders</h1>
          <p className="mt-1 text-sm text-slate-500">Review and update customer orders.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          placeholder="Search order number..."
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(0);
            setLoading(true);
            setError("");
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 sm:w-64 focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
            setLoading(true);
            setError("");
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
        >
          <option value="">All statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>

      {loading ? (
        <Loading />
      ) : !data || data.totalElements === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">{msg.noOrders}</div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(data?.content ?? []).map((order) => (
                <tr key={order.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{order.shippingAddress.recipientName}</div>
                    <div className="text-xs text-gray-500">{order.shippingAddress.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {order.totalAmount.toLocaleString("vi-VN")} đ
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{order.paymentMethod}</div>
                    <div
                      className={`font-medium ${order.paymentStatus === "PAID" ? "text-green-600" : "text-yellow-600"}`}
                    >
                      {order.paymentStatus}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          order.status,
                          e.target.value as OrderStatus
                        )
                      }
                      className={`rounded-md border border-transparent px-2.5 py-1.5 text-xs font-medium focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none focus-visible:border-current ${STATUS_COLORS[order.status] ?? "bg-slate-100 text-slate-700"}`}
                    >
                      {[
                        order.status,
                        ...(STATUS_TRANSITIONS[order.status] ?? []),
                      ].map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-sm font-semibold text-primary hover:text-primary-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>

          {/* Pagination */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page {data.page + 1} of {data.totalPages} · {data.totalElements} orders
            </p>
            <Pagination
              currentPage={page + 1}
              totalPages={data.totalPages}
              onPageChange={(nextPage) => {
                setPage(nextPage - 1);
                setLoading(true);
                setError("");
              }}
              disabled={loading}
            />
          </div>
        </>
      )}
    </div>
  );
}
