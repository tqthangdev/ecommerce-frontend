"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Package,
  ShoppingBag,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import DashboardCard from "@/components/admin/DashboardCard";
import Loading from "@/components/ui/Loading";
import {
  getDashboardStats,
  getRecentOrders,
  RecentOrder,
} from "@/services/admin/dashboard.service";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-warning-surface text-warning ring-warning/20",
  CONFIRMED: "bg-info-surface text-info ring-info/20",
  PROCESSING: "bg-surface-muted text-foreground ring-border",
  SHIPPING: "bg-info-surface text-info ring-info/20",
  DELIVERED: "bg-success-surface text-success ring-success/20",
  CANCELLED: "bg-surface-muted text-muted ring-border",
  REFUNDED: "bg-danger-surface text-danger ring-danger/20",
};

const PAYMENT_STYLES: Record<string, string> = {
  PAID: "bg-success-surface text-success ring-success/20",
  PENDING: "bg-warning-surface text-warning ring-warning/20",
  FAILED: "bg-danger-surface text-danger ring-danger/20",
  REFUNDED: "bg-surface-muted text-muted ring-border",
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const metrics: {
  title: string;
  icon: LucideIcon;
  accent: string;
  iconBackground: string;
}[] = [
  {
    title: "Products",
    icon: Package,
    accent: "text-info",
    iconBackground: "bg-info-surface",
  },
  {
    title: "Orders",
    icon: ShoppingBag,
    accent: "text-primary",
    iconBackground: "bg-primary/10",
  },
  {
    title: "Users",
    icon: Users,
    accent: "text-success",
    iconBackground: "bg-success-surface",
  },
  {
    title: "Revenue",
    icon: CreditCard,
    accent: "text-warning",
    iconBackground: "bg-warning-surface",
  },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<{
    totalProducts: number;
    totalOrders: number;
    totalUsers: number;
    totalRevenue: number;
  } | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardStats(), getRecentOrders()])
      .then(([s, o]) => {
        setStats(s);
        setRecentOrders(o);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const values = [
    stats?.totalProducts?.toString() ?? "—",
    stats?.totalOrders?.toString() ?? "—",
    stats?.totalUsers?.toString() ?? "—",
    stats?.totalRevenue
      ? `${Number(stats.totalRevenue).toLocaleString("vi-VN")} ₫`
      : "—",
  ];

  return (
    <div className="mx-auto w-full max-w-7xl">
      <header className="mb-7 flex flex-col gap-1 sm:mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Store overview
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 max-w-xl text-sm text-muted sm:text-base">
          A snapshot of your store’s activity.
        </p>
      </header>

      <section
        aria-label="Store metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map(({ title, icon: Icon, accent, iconBackground }, index) => (
          <DashboardCard
            key={title}
            title={title}
            value={values[index]}
            icon={<Icon aria-hidden="true" size={19} strokeWidth={1.8} />}
            accentClassName={accent}
            iconBackgroundClassName={iconBackground}
          />
        ))}
      </section>

      <section className="mt-8 overflow-hidden rounded-card border border-border bg-surface shadow-card sm:mt-10">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Recent orders
            </h2>
            <p className="mt-1 text-sm text-muted">
              The latest activity from your customers.
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex min-h-10 items-center self-start rounded-control border border-primary bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:self-auto"
          >
            View all orders
            <span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center px-6 py-10 text-center">
            <span className="mb-4 flex size-11 items-center justify-center rounded-full bg-surface-muted text-muted">
              <ShoppingBag size={20} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-foreground">No orders yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted">
              New customer orders will appear here when they come in.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface-muted/70 text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-6 py-3.5">Order</th>
                  <th scope="col" className="px-4 py-3.5">Date</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Total</th>
                  <th scope="col" className="px-4 py-3.5">Payment</th>
                  <th scope="col" className="px-6 py-3.5">Order status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.map((order) => {
                  const statusStyle =
                    STATUS_STYLES[order.status] ??
                    "bg-surface-muted text-muted ring-border";
                  const paymentStyle =
                    PAYMENT_STYLES[order.paymentStatus] ??
                    "bg-surface-muted text-muted ring-border";

                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-surface-muted/50 focus-within:bg-surface-muted/50"
                    >
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-foreground">
                        {order.orderNumber}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums text-foreground">
                        {Number(order.totalAmount).toLocaleString("vi-VN")} đ
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-foreground">{order.paymentMethod}</div>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${paymentStyle}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyle}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
