"use client";

import Link from "next/link";

import { useCartStore } from "@/stores/cart.store";

export default function CartSummary() {
  const items = useCartStore((state) => state.items);

  const total = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0
  );

  return (
    <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-lg font-bold text-slate-900">Order Summary</h2>

      <div className="flex justify-between text-lg">
        <span>Total</span>

        <span className="font-bold text-blue-700">{total.toLocaleString("vi-VN")} ₫</span>
      </div>

      <Link href="/checkout" className="mt-6 block rounded-xl bg-blue-700 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-blue-800">
        Checkout
      </Link>
    </div>
  );
}
