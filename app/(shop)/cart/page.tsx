"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";
import EmptyCart from "@/components/cart/EmptyCart";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useCartStore } from "@/stores/cart.store";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [showBulkRemoveConfirm, setShowBulkRemoveConfirm] = useState(false);

  const allSelected = items.length > 0 && selected.size === items.length;
  const bulkSelectedItems = items.filter((i) => selected.has(i.variant.id));

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(items.map((i) => i.variant.id)));
  }

  function toggleItem(variantId: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(variantId)) next.delete(variantId);
      else next.add(variantId);
      return next;
    });
  }

  async function handleBulkRemove() {
    setShowBulkRemoveConfirm(false);
    const ids = [...selected];
    setSelected(new Set());
    await Promise.all(ids.map((id) => removeItem(id)));
  }

  if (items.length === 0) return <EmptyCart />;

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Your selection</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Shopping cart</h1>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
            <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all items" className="h-4 w-4 cursor-pointer accent-blue-700" id="allSelected" />
            <label htmlFor="allSelected" className="cursor-pointer select-none text-sm font-semibold text-slate-700">Select all</label>
            <button onClick={() => setShowBulkRemoveConfirm(true)} disabled={selected.size === 0} type="button" aria-label="Remove selected items" className="ml-auto flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40">
              <Trash2 size={17} />
              <span>Delete selected</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <CartItem
                key={item.variant?.id ? `${item.product.id}-${item.variant.id}` : String(item.product.id)}
                item={item}
                selected={selected.has(item.variant.id)}
                onToggleSelect={toggleItem}
              />
            ))}
          </div>
        </section>

        <CartSummary />
      </div>

      <ConfirmDialog
        open={showBulkRemoveConfirm}
        title="Remove selected products"
        description={`Are you sure you want to remove ${bulkSelectedItems.length} item(s) from your cart?`}
        confirmText="Yes"
        cancelText="No"
        onConfirm={handleBulkRemove}
        onCancel={() => setShowBulkRemoveConfirm(false)}
      />
    </main>
  );
}
