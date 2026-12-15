"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CreditCard,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { useCartStore } from "@/stores/cart.store";
import { checkout } from "@/services/order.service";
import { createAddress, getAddresses } from "@/services/address.service";
import { getErrorMessage } from "@/lib/api";
import { msg } from "@/lib/messages";
import type { CheckoutRequest, PaymentMethod } from "@/types/order";
import type { Address, AddressRequest } from "@/types/address";
import type { CartItem } from "@/types/cart";

type CheckoutStep = "checkout" | "confirmation";

function getCartThumbnail(item: CartItem) {
  if (item.variant.imageUrl) return item.variant.imageUrl;
  if (item.product.imageUrl) return item.product.imageUrl;
  return "/images/placeholder.jpg";
}

function formatPrice(value: number) {
  return `${value.toLocaleString("vi-VN")} ₫`;
}

function getNewAddressFullText(address: AddressRequest) {
  return [
    address.streetAddress,
    address.wardName,
    address.districtName,
    address.provinceName,
  ].filter(Boolean).join(", ");
}

const fieldClass =
  "w-full rounded-[var(--ui-radius-control)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--foreground-subtle)] focus:border-[var(--primary)]";

export default function CheckoutForm() {
  const router = useRouter();
  const { items, clear } = useCartStore();
  const submitLock = useRef(false);
  const addressCreationKey = useRef<string | null>(null);
  const [step, setStep] = useState<CheckoutStep>("checkout");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null,
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState<AddressRequest>({
    recipientName: "",
    phone: "",
    provinceCode: "",
    provinceName: "",
    districtCode: "",
    districtName: "",
    wardCode: "",
    wardName: "",
    streetAddress: "",
    setAsDefault: true,
  });
  const [createdAddressId, setCreatedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [addressError, setAddressError] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0,
  );
  const shippingFee = subtotal >= 500000 ? 0 : 30000;
  const total = subtotal + shippingFee;
  const selectedAddress = addresses.find((address) =>
    address.id === selectedAddressId
  );
  const newAddressFullText = getNewAddressFullText(newAddress);

  useEffect(() => {
    getAddresses()
      .then(setAddresses)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const defaultAddr = addresses.find((address) => address.defaultAddress);
    if (defaultAddr && !selectedAddressId && !showNewAddress) {
      setSelectedAddressId(defaultAddr.id);
    }
  }, [addresses, selectedAddressId, showNewAddress]);

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateNewAddress(patch: Partial<AddressRequest>) {
    setNewAddress((current) => ({ ...current, ...patch }));
    // If the user edits an address after a failed place-order attempt, the
    // next attempt must persist the updated details instead of reusing the old id.
    setCreatedAddressId(null);
    addressCreationKey.current = null;
  }

  function validateCheckoutStep() {
    if (items.length === 0) {
      setError(msg.cartEmpty);
      scrollTop();
      return false;
    }

    if (showNewAddress) {
      const requiredValues = [
        newAddress.recipientName,
        newAddress.phone,
        newAddress.provinceName,
        newAddress.districtName,
        newAddress.wardName,
        newAddress.streetAddress,
      ];
      if (requiredValues.some((value) => !value.trim())) {
        setError(msg.selectShippingAddress);
        setAddressError(true);
        scrollTop();
        return false;
      }
    } else if (
      !selectedAddressId ||
      !addresses.some((address) => address.id === selectedAddressId)
    ) {
      setError(msg.selectShippingAddress);
      setAddressError(true);
      scrollTop();
      return false;
    }

    setError("");
    setAddressError(false);
    return true;
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step === "checkout") {
      if (!validateCheckoutStep()) return;
      setStep("confirmation");
      setError("");
      scrollTop();
      return;
    }

    void handlePlaceOrder();
  }

  async function handlePlaceOrder() {
    if (submitLock.current || loading) return;

    if (items.length === 0) {
      setError(msg.cartEmpty);
      setStep("checkout");
      scrollTop();
      return;
    }

    if (
      !showNewAddress && (
        !selectedAddressId ||
        !addresses.some((address) => address.id === selectedAddressId)
      )
    ) {
      setError(msg.selectShippingAddress);
      setAddressError(true);
      setStep("checkout");
      scrollTop();
      return;
    }

    submitLock.current = true;
    setLoading(true);
    setError("");

    try {
      let addressId = showNewAddress ? createdAddressId : selectedAddressId;

      // Persist a newly entered address only after the user confirms the order.
      // Keep its id after a checkout API failure so retrying cannot create a duplicate.
      if (showNewAddress && !addressId) {
        // Keep the same key when the server may have committed but the response
        // was lost; only an address edit starts a new logical create attempt.
        const idempotencyKey = addressCreationKey.current ??
          crypto.randomUUID();
        addressCreationKey.current = idempotencyKey;
        const created = await createAddress(newAddress, idempotencyKey);
        addressId = created.id;
        setCreatedAddressId(created.id);
        setAddresses((current) => [...current, created]);
      }

      if (!addressId) {
        setError(msg.selectShippingAddress);
        setAddressError(true);
        setStep("checkout");
        return;
      }

      const payload: CheckoutRequest = {
        addressId,
        paymentMethod,
        notes: notes || undefined,
        couponCode: couponCode || undefined,
      };

      const result = await checkout(payload);

      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
        return;
      }

      clear();
      router.push(`/checkout/success?order=${result.orderNumber}`);
    } catch (err) {
      console.log("Checkout error:", err);
      setError(getErrorMessage(err));
      scrollTop();
    } finally {
      submitLock.current = false;
      setLoading(false);
    }
  }

  function handleChooseSavedAddress(id: number) {
    setSelectedAddressId(id);
    setAddressError(false);
    setError("");
  }

  function handleToggleNewAddress() {
    setShowNewAddress((current) => !current);
    setAddressError(false);
    setError("");
  }

  const confirmationAddress = showNewAddress
    ? {
      recipientName: newAddress.recipientName,
      phone: newAddress.phone,
      fullAddress: newAddressFullText,
    }
    : selectedAddress;

  return (
    <div>
      <nav
        aria-label="Checkout progress"
        className="mb-6 flex items-center gap-3 sm:gap-5"
      >
        <div
          className={`flex items-center gap-2 text-xs font-semibold ${
            step === "checkout"
              ? "text-[var(--primary)]"
              : "text-[var(--success)]"
          }`}
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step === "checkout"
                ? "bg-[var(--primary)] text-white"
                : "bg-[var(--success-surface)] text-[var(--success)]"
            }`}
          >
            {step === "confirmation" ? <Check size={16} /> : "1"}
          </span>
          Checkout details
        </div>
        <span className="h-px w-8 bg-[var(--border-strong)] sm:w-14" />
        <div
          className={`flex items-center gap-2 text-xs font-semibold ${
            step === "confirmation"
              ? "text-[var(--primary)]"
              : "text-[var(--foreground-subtle)]"
          }`}
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step === "confirmation"
                ? "bg-[var(--primary)] text-white"
                : "border border-[var(--border-strong)]"
            }`}
          >
            2
          </span>
          Confirmation
        </div>
      </nav>

      <form
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
      >
        <div className="min-w-0 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 border border-[var(--danger)] bg-[var(--danger-surface)] px-4 py-3 text-sm text-[var(--danger)]"
            >
              <span className="mt-0.5 font-bold">!</span>
              <p>{error}</p>
            </div>
          )}

          {step === "checkout"
            ? (
              <>
                <section className="border border-[var(--border)] bg-[var(--surface)]">
                  <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6">
                    <span className="flex h-9 w-9 items-center justify-center bg-[var(--surface-muted)] text-[var(--primary)]">
                      <Package size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-semibold text-[var(--foreground)]">
                        Your items
                      </h2>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        {items.length} product{items.length === 1 ? "" : "s"}
                        {" "}
                        in this order
                      </p>
                    </div>
                    <Link
                      href="/cart"
                      className="ml-auto text-xs font-semibold text-[var(--primary)] underline-offset-4 hover:underline"
                    >
                      Edit cart
                    </Link>
                  </div>
                  {items.length > 0
                    ? (
                      <div className="divide-y divide-[var(--border)] px-5 sm:px-6">
                        {items.map((item) => (
                          <div
                            key={`${item.product.id}-${item.variant.id}`}
                            className="flex gap-4 py-4"
                          >
                            <div className="h-20 w-20 shrink-0 overflow-hidden bg-[var(--surface-muted)]">
                              <img
                                src={getCartThumbnail(item)}
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col justify-center">
                              <p className="line-clamp-2 text-sm font-semibold text-[var(--foreground)]">
                                {item.product.name}
                              </p>
                              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                                {[item.variant.color, item.variant.size].filter(
                                  Boolean,
                                ).join(" / ") || "Standard"}
                              </p>
                              <p className="mt-1 text-xs text-[var(--foreground-subtle)]">
                                Quantity: {item.quantity}
                              </p>
                            </div>
                            <p className="shrink-0 self-center text-sm font-semibold tabular-nums text-[var(--foreground)]">
                              {formatPrice(item.variant.price * item.quantity)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )
                    : (
                      <div className="px-6 py-10 text-center">
                        <p className="text-sm text-[var(--foreground-muted)]">
                          Your cart is empty.
                        </p>
                        <Link
                          href="/products"
                          className="mt-3 inline-flex text-sm font-semibold text-[var(--primary)] hover:underline"
                        >
                          Browse products
                        </Link>
                      </div>
                    )}
                </section>

                <section
                  className={`border bg-[var(--surface)] ${
                    addressError
                      ? "border-[var(--danger)]"
                      : "border-[var(--border)]"
                  }`}
                >
                  <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6">
                    <span className="flex h-9 w-9 items-center justify-center bg-[var(--surface-muted)] text-[var(--primary)]">
                      <MapPin size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-semibold text-[var(--foreground)]">
                        Delivery address
                      </h2>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        Where should we send your order?
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3 p-5 sm:p-6">
                    {!showNewAddress && addresses.length > 0 && (
                      <div className="grid gap-3">
                        {addresses.map((address) => {
                          const selected = selectedAddressId === address.id;
                          return (
                            <label
                              key={address.id}
                              className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                                selected
                                  ? "border-[var(--primary)] bg-[var(--info-surface)]"
                                  : "border-[var(--border)] hover:border-[var(--border-strong)]"
                              }`}
                            >
                              <input
                                type="radio"
                                name="address"
                                checked={selected}
                                onChange={() =>
                                  handleChooseSavedAddress(address.id)}
                                className="mt-1 h-4 w-4 accent-[var(--primary)]"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                                  {address.recipientName}
                                  <span className="font-normal text-[var(--foreground-muted)]">
                                    {address.phone}
                                  </span>
                                  {address.defaultAddress && (
                                    <span className="bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground-muted)]">
                                      Default
                                    </span>
                                  )}
                                </span>
                                <span className="mt-1 block text-sm leading-6 text-[var(--foreground-muted)]">
                                  {address.fullAddress}
                                </span>
                              </span>
                              {selected && (
                                <Check
                                  size={17}
                                  className="mt-0.5 shrink-0 text-[var(--primary)]"
                                  aria-hidden="true"
                                />
                              )}
                            </label>
                          );
                        })}
                      </div>
                    )}
                    {selectedAddress && !showNewAddress && (
                      <p className="flex items-center gap-2 text-xs text-[var(--success)]">
                        <Check size={14} aria-hidden="true" />{" "}
                        Delivery address selected
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleToggleNewAddress}
                      className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
                    >
                      <Plus size={16} aria-hidden="true" />
                      {showNewAddress
                        ? "Use a saved address"
                        : "Add a new address"}
                    </button>
                    {showNewAddress && (
                      <div className="grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
                        <label className="space-y-1.5 text-xs font-medium text-[var(--foreground-muted)] sm:col-span-2">
                          Recipient name
                          <input
                            autoComplete="name"
                            placeholder="Full name"
                            value={newAddress.recipientName}
                            onChange={(event) =>
                              updateNewAddress({
                                recipientName: event.target.value,
                              })}
                            required
                            className={fieldClass}
                          />
                        </label>
                        <label className="space-y-1.5 text-xs font-medium text-[var(--foreground-muted)] sm:col-span-2">
                          Phone number
                          <input
                            autoComplete="tel"
                            type="tel"
                            placeholder="Phone number"
                            value={newAddress.phone}
                            onChange={(event) =>
                              updateNewAddress({ phone: event.target.value })}
                            required
                            className={fieldClass}
                          />
                        </label>
                        <label className="space-y-1.5 text-xs font-medium text-[var(--foreground-muted)]">
                          Province / City
                          <input
                            autoComplete="address-level1"
                            placeholder="Province / City"
                            value={newAddress.provinceName}
                            onChange={(event) =>
                              updateNewAddress({
                                provinceName: event.target.value,
                                provinceCode: event.target.value,
                              })}
                            required
                            className={fieldClass}
                          />
                        </label>
                        <label className="space-y-1.5 text-xs font-medium text-[var(--foreground-muted)]">
                          District
                          <input
                            autoComplete="address-level2"
                            placeholder="District"
                            value={newAddress.districtName}
                            onChange={(event) =>
                              updateNewAddress({
                                districtName: event.target.value,
                                districtCode: event.target.value,
                              })}
                            required
                            className={fieldClass}
                          />
                        </label>
                        <label className="space-y-1.5 text-xs font-medium text-[var(--foreground-muted)]">
                          Ward
                          <input
                            placeholder="Ward"
                            value={newAddress.wardName}
                            onChange={(event) =>
                              updateNewAddress({
                                wardName: event.target.value,
                                wardCode: event.target.value,
                              })}
                            required
                            className={fieldClass}
                          />
                        </label>
                        <label className="space-y-1.5 text-xs font-medium text-[var(--foreground-muted)] sm:col-span-2">
                          Street address
                          <input
                            autoComplete="street-address"
                            placeholder="House number, street name"
                            value={newAddress.streetAddress}
                            onChange={(event) =>
                              updateNewAddress({
                                streetAddress: event.target.value,
                              })}
                            required
                            className={fieldClass}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </section>

                <section className="border border-[var(--border)] bg-[var(--surface)]">
                  <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6">
                    <span className="flex h-9 w-9 items-center justify-center bg-[var(--surface-muted)] text-[var(--primary)]">
                      <CreditCard size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-semibold text-[var(--foreground)]">
                        Payment method
                      </h2>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        Choose how you want to pay
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
                    {([
                      {
                        method: "COD",
                        title: "Cash on delivery",
                        detail: "Pay when your order arrives",
                        disabled: false,
                      },
                      {
                        method: "VNPAY",
                        title: "VNPay",
                        detail: "Online payment",
                        disabled: true,
                      },
                      {
                        method: "MOMO",
                        title: "MoMo",
                        detail: "E-wallet",
                        disabled: true,
                      },
                    ] as {
                      method: PaymentMethod;
                      title: string;
                      detail: string;
                      disabled: boolean;
                    }[]).map((option) => {
                      const selected = paymentMethod === option.method;
                      return (
                        <label
                          key={option.method}
                          className={`relative flex gap-3 border p-4 ${
                            option.disabled
                              ? "cursor-not-allowed opacity-50"
                              : "cursor-pointer"
                          } ${
                            selected
                              ? "border-[var(--primary)] bg-[var(--info-surface)]"
                              : "border-[var(--border)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            value={option.method}
                            disabled={option.disabled}
                            checked={selected}
                            onChange={() => setPaymentMethod(option.method)}
                            className="mt-1 h-4 w-4 accent-[var(--primary)]"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[var(--foreground)]">
                              {option.title}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-[var(--foreground-muted)]">
                              {option.detail}
                            </span>
                            {option.disabled && (
                              <span className="mt-2 inline-block text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
                                Coming soon
                              </span>
                            )}
                          </span>
                          {selected && (
                            <Check
                              size={15}
                              className="absolute right-3 top-3 text-[var(--primary)]"
                              aria-hidden="true"
                            />
                          )}
                        </label>
                      );
                    })}
                  </div>
                </section>

                <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                  <label
                    htmlFor="order-notes"
                    className="block text-sm font-semibold text-[var(--foreground)]"
                  >
                    Order notes{" "}
                    <span className="font-normal text-[var(--foreground-muted)]">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="order-notes"
                    placeholder="Delivery instructions or other details"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={3}
                    className={`${fieldClass} mt-3 min-h-24 resize-y`}
                  />
                </section>

                <section className="border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <Tag
                      size={18}
                      className="text-[var(--foreground-muted)]"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="text-sm font-semibold text-[var(--foreground)]">
                        Coupon code
                      </h2>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        Discount codes are not available yet.
                      </p>
                    </div>
                    <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-[var(--foreground-subtle)]">
                      Coming soon
                    </span>
                  </div>
                  <div className="mt-4 flex gap-2 opacity-60">
                    <input
                      aria-label="Coupon code"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      disabled
                      onChange={(event) => setCouponCode(event.target.value)}
                      className={`min-w-0 flex-1 ${fieldClass}`}
                    />
                    <button
                      type="button"
                      disabled
                      className="min-h-11 border border-[var(--border)] px-4 text-xs font-semibold text-[var(--foreground-muted)]"
                    >
                      Apply
                    </button>
                  </div>
                </section>
              </>
            )
            : (
              <>
                <section className="border border-[var(--border)] bg-[var(--surface)]">
                  <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                        Final review
                      </p>
                      <h2 className="mt-1 font-serif text-2xl text-[var(--foreground)]">
                        Review your order
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("checkout");
                        setError("");
                        scrollTop();
                      }}
                      className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[var(--primary)] hover:underline"
                    >
                      <ArrowLeft size={15} aria-hidden="true" /> Edit details
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border)] px-5 sm:px-6">
                    {items.map((item) => (
                      <div
                        key={`${item.product.id}-${item.variant.id}`}
                        className="flex gap-4 py-4"
                      >
                        <div className="h-16 w-16 shrink-0 overflow-hidden bg-[var(--surface-muted)]">
                          <img
                            src={getCartThumbnail(item)}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[var(--foreground)]">
                            {item.product.name}
                          </p>
                          <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                            {[item.variant.color, item.variant.size].filter(
                              Boolean,
                            ).join(" / ") || "Standard"} · Qty {item.quantity}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold tabular-nums text-[var(--foreground)]">
                          {formatPrice(item.variant.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <MapPin
                      size={18}
                      className="text-[var(--primary)]"
                      aria-hidden="true"
                    />
                    <h2 className="font-semibold text-[var(--foreground)]">
                      Delivery details
                    </h2>
                  </div>
                  {confirmationAddress
                    ? (
                      <div className="mt-4 space-y-1 text-sm">
                        <p className="font-semibold text-[var(--foreground)]">
                          {confirmationAddress.recipientName}
                        </p>
                        <p className="text-[var(--foreground-muted)]">
                          {confirmationAddress.phone}
                        </p>
                        <p className="leading-6 text-[var(--foreground-muted)]">
                          {confirmationAddress.fullAddress}
                        </p>
                        {showNewAddress && (
                          <p className="pt-2 text-xs text-[var(--foreground-subtle)]">
                            New address — it will be saved when you place the
                            order.
                          </p>
                        )}
                      </div>
                    )
                    : (
                      <p className="mt-3 text-sm text-[var(--danger)]">
                        No valid delivery address selected. Go back and choose
                        one.
                      </p>
                    )}
                </section>

                <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <CreditCard
                      size={18}
                      className="text-[var(--primary)]"
                      aria-hidden="true"
                    />
                    <h2 className="font-semibold text-[var(--foreground)]">
                      Payment and instructions
                    </h2>
                  </div>
                  <p className="mt-3 text-sm font-medium text-[var(--foreground)]">
                    {paymentMethod === "COD"
                      ? "Cash on delivery"
                      : paymentMethod}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[var(--foreground-muted)]">
                    {notes.trim() || "No additional notes."}
                  </p>
                </section>
              </>
            )}
        </div>

        <aside className="h-fit border border-[var(--border)] bg-[var(--surface)] lg:sticky lg:top-24">
          <div className="border-b border-[var(--border)] px-5 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
              Order overview
            </p>
            <h2 className="mt-2 font-serif text-2xl tracking-tight text-[var(--foreground)]">
              {step === "checkout" ? "Order summary" : "Confirmed totals"}
            </h2>
          </div>
          <div className="space-y-4 px-5 py-5">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-[var(--foreground-muted)]">Subtotal</span>
              <span className="font-medium tabular-nums text-[var(--foreground)]">
                {formatPrice(subtotal)}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm">
              <span className="flex items-center gap-2 text-[var(--foreground-muted)]">
                <Truck size={15} aria-hidden="true" /> Shipping
              </span>
              <span className="font-medium tabular-nums text-[var(--foreground)]">
                {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
              </span>
            </div>
            <p className="border-b border-[var(--border)] pb-4 text-xs leading-5 text-[var(--foreground-subtle)]">
              {shippingFee === 0
                ? "Your order qualifies for free shipping."
                : "Free shipping on orders from 500,000 ₫."}
            </p>
            <div className="flex items-end justify-between gap-4 pt-1">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                Total
              </span>
              <span className="text-2xl font-semibold tabular-nums tracking-tight text-[var(--primary)]">
                {formatPrice(total)}
              </span>
            </div>

            {step === "checkout"
              ? (
                <button
                  type="submit"
                  disabled={items.length === 0}
                  className="group inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue to confirmation
                  <ChevronRight
                    size={17}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              )
              : (
                <button
                  type="submit"
                  disabled={loading || items.length === 0 ||
                    !confirmationAddress}
                  className="group inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Placing order..." : "Place order"}
                  {!loading && <Check size={17} aria-hidden="true" />}
                </button>
              )}

            <p className="flex items-center justify-center gap-2 text-[11px] leading-5 text-[var(--foreground-subtle)]">
              <ShieldCheck size={14} aria-hidden="true" />
              {step === "checkout"
                ? "Review every detail before placing your order"
                : "Your order will be created only after you confirm"}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
