"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cart.store";
import { useAuthStore } from "@/stores/auth.store";
import { Product, ProductVariant as ProductVariantType } from "@/types/product";
import VariantSelector from "./VariantSelector";

const NO_COLOR = "__no_color__";

type Props = {
  product: Product;
  onVariantChange?: (variant: ProductVariantType | undefined) => void;
  autoSelectInStock?: boolean;
  onAdded?: (variant: ProductVariantType) => void;
};

export default function ProductVariant({
  product,
  onVariantChange,
  autoSelectInStock = false,
  onAdded,
}: Props) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const user = useAuthStore((state) => state.user);

  const variants = useMemo(
    () => (product.variants ?? []).filter((variant) => variant.active),
    [product.variants],
  );
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState<number>();
  const selectedVariantIdRef = useRef<number | undefined>(undefined);
  const [quantityInput, setQuantityInput] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const currentSelection = variants.find(
      (variant) => variant.id === selectedVariantIdRef.current,
    );
    const nextVariant = currentSelection && currentSelection.stockQuantity > 0
      ? currentSelection
      : (autoSelectInStock
        ? variants.find((variant) => variant.stockQuantity > 0)
        : undefined) ?? currentSelection ?? variants[0];

    setSelectedColor(String(nextVariant?.color ?? "").trim());
    setSelectedSize(String(nextVariant?.size ?? "").trim());
    selectedVariantIdRef.current = nextVariant?.id;
    setSelectedVariantId(nextVariant?.id);
    onVariantChange?.(nextVariant);
  }, [product.id, variants, autoSelectInStock, onVariantChange]);

  const selectedVariant = variants.find((variant) =>
    variant.id === selectedVariantId
  );
  const stock = selectedVariant?.stockQuantity ?? 0;

  const quantity = Math.min(
    Math.max(quantityInput, 1),
    Math.max(stock, 1),
  );

  function handleColorChange(color: string) {
    const matchingVariants = variants.filter((variant) => {
      const variantColor = String(variant.color ?? "").trim();
      return color === NO_COLOR ? !variantColor : variantColor === color;
    });
    const nextVariant =
      matchingVariants.find((variant) => variant.stockQuantity > 0) ??
        matchingVariants[0];

    setSelectedColor(color === NO_COLOR ? "" : color);
    setSelectedSize(String(nextVariant?.size ?? "").trim());
    selectedVariantIdRef.current = nextVariant?.id;
    setSelectedVariantId(nextVariant?.id);
    onVariantChange?.(nextVariant);
  }

  function handleSizeChange(size: string) {
    const matchingVariants = variants.filter(
      (variant) =>
        String(variant.color ?? "").trim() === selectedColor &&
        String(variant.size ?? "").trim() === size,
    );
    const nextVariant =
      matchingVariants.find((variant) => variant.stockQuantity > 0) ??
        matchingVariants[0];

    setSelectedSize(size);
    selectedVariantIdRef.current = nextVariant?.id;
    setSelectedVariantId(nextVariant?.id);
    onVariantChange?.(nextVariant);
  }

  function handleQuantityInput(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    if (raw === "") {
      setQuantityInput(1);
      return;
    }

    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      setQuantityInput(Math.min(Math.max(parsed, 1), Math.max(stock, 1)));
    }
  }

  async function addToCart() {
    if (!selectedVariant || stock <= 0 || adding) return;

    if (!user) {
      router.push("/login?from=/products/" + product.slug);
      return;
    }

    const primaryImage =
      product.images?.find((image) => image.primary)?.imageUrl ??
        product.images?.[0]?.imageUrl;

    setAdding(true);
    try {
      await addItem({
        product: {
          ...product,
          imageUrl: selectedVariant.imageUrl || primaryImage,
        },
        variant: selectedVariant,
        quantity,
      });
      onAdded?.(selectedVariant);
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--foreground-subtle)]">
            Selected price
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--primary)]">
            {selectedVariant
              ? `${selectedVariant.price.toLocaleString("vi-VN")} ₫`
              : "Choose an option"}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            stock > 0
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
          aria-live="polite"
        >
          {stock > 0 ? `${stock} in stock` : "Out of stock"}
        </span>
      </div>

      <VariantSelector
        variants={variants}
        selectedColor={selectedColor}
        selectedSize={selectedSize}
        onColorChange={handleColorChange}
        onSizeChange={handleSizeChange}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <label
            htmlFor="product-quantity"
            className="mb-2 block text-sm font-semibold text-[var(--foreground)]"
          >
            Quantity
          </label>
          <div className="inline-flex h-11 items-center border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            <button
              onClick={() => setQuantityInput(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              type="button"
              aria-label="Decrease quantity"
              className="grid h-9 w-9 place-items-center text-[var(--foreground-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <input
              id="product-quantity"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              min={1}
              max={Math.max(stock, 1)}
              value={quantity}
              onChange={handleQuantityInput}
              aria-label="Quantity"
              className="h-9 w-14 min-w-0 border-0 bg-transparent p-0 text-center text-base font-semibold tabular-nums text-[var(--foreground)] outline-none focus:ring-0"
            />
            <button
              onClick={() => setQuantityInput(Math.min(stock, quantity + 1))}
              disabled={stock <= 0 || quantity >= stock}
              type="button"
              aria-label="Increase quantity"
              className="grid h-9 w-9 place-items-center text-[var(--foreground-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-[var(--foreground-subtle)]">
            Subtotal
          </p>
          <p className="mt-1 text-lg font-bold text-[var(--foreground)]">
            {((selectedVariant?.price ?? 0) * quantity).toLocaleString("vi-VN")}
            {" "}
            ₫
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={addToCart}
        disabled={!selectedVariant || stock <= 0 || adding}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[var(--border-strong)] disabled:text-[var(--foreground-subtle)]"
      >
        <ShoppingBag size={18} aria-hidden="true" />
        {adding
          ? "Adding to cart…"
          : stock > 0
          ? "Add to cart"
          : "Currently unavailable"}
      </button>
    </div>
  );
}
