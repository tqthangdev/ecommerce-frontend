"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LogOut,
  Package,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { logout as logoutApi } from "@/lib/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { canAccessAdmin } from "@/lib/permission";

const theme = {
  "--background": "#f7f6f1",
  "--surface": "#fffefa",
  "--surface-muted": "#efede5",
  "--foreground": "#292b26",
  "--foreground-muted": "#666960",
  "--border": "#e4e0d7",
  "--border-strong": "#cbc5b9",
  "--primary": "#9f5037",
  "--primary-hover": "#843f2d",
} as React.CSSProperties;

export default function AccountPage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function handleLogout() {
    setConfirmOpen(false);
    try {
      await logoutApi();
    } finally {
      logout();
      window.location.href = "/login";
    }
  }

  const initials = user?.name.trim().split(" ").slice(0, 2).map((part) =>
    part[0]?.toUpperCase()
  ).join("");

  return (
    <div
      style={theme}
      className="min-h-[65vh] bg-[var(--background)] text-[var(--foreground)]"
    >
      <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:px-12">
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-[var(--foreground-muted)]"
        >
          <Link href="/" className="hover:text-[var(--primary)]">Shopora</Link>
          <span className="mx-2">/</span>
          <span className="text-[var(--primary)]">Account</span>
        </nav>

        <header className="mt-8 border-b border-[var(--border)] pb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
            Your Shopora space
          </p>
          <h1 className="font-serif text-[clamp(2.7rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">
            {user ? "Your account" : "Welcome to Shopora"}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--foreground-muted)]">
            {user
              ? "Your profile and everything you need to manage your shopping, together in one place."
              : "Sign in to keep track of your orders and make your next visit a little easier."}
          </p>
        </header>

        {user
          ? (
            <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
              <section className="border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
                <div className="flex items-center gap-4 border-b border-[var(--border)] pb-6">
                  <span className="grid size-14 place-items-center bg-[var(--surface-muted)] font-serif text-xl text-[var(--primary)]">
                    {initials || <UserRound size={22} />}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold">
                      {user.name}
                    </h2>
                    <p className="mt-1 truncate text-sm text-[var(--foreground-muted)]">
                      {user.email}
                    </p>
                  </div>
                </div>
                <dl className="grid gap-4 py-6 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[var(--foreground-muted)]">
                      Full name
                    </dt>
                    <dd className="mt-2 font-medium">{user.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-[var(--foreground-muted)]">
                      Email address
                    </dt>
                    <dd className="mt-2 break-all font-medium">{user.email}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex min-h-11 items-center gap-2 border border-[var(--border-strong)] px-4 text-sm font-semibold text-[var(--foreground-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  <LogOut size={16} /> Log out
                </button>
              </section>

              <section
                className="grid gap-3 sm:grid-cols-2"
                aria-label="Account shortcuts"
              >
                <Link
                  href="/orders"
                  className="group flex min-h-48 flex-col justify-between border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--primary)]"
                >
                  <span className="grid size-11 place-items-center bg-[var(--surface-muted)] text-[var(--primary)]">
                    <Package size={20} />
                  </span>
                  <span>
                    <span className="flex items-center justify-between text-lg font-semibold">
                      My orders <ArrowRight size={18} />
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-[var(--foreground-muted)]">
                      Review purchases and follow delivery progress.
                    </span>
                  </span>
                </Link>
                <Link
                  href="/products"
                  className="group flex min-h-48 flex-col justify-between border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--primary)]"
                >
                  <span className="grid size-11 place-items-center bg-[var(--surface-muted)] text-[var(--primary)]">
                    <ShoppingBag size={20} />
                  </span>
                  <span>
                    <span className="flex items-center justify-between text-lg font-semibold">
                      Explore products <ArrowRight size={18} />
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-[var(--foreground-muted)]">
                      Discover something worth bringing home.
                    </span>
                  </span>
                </Link>
                {canAccessAdmin(user.roles) && (
                  <Link
                    href="/admin"
                    className="group flex min-h-32 items-center justify-between border border-[var(--border)] bg-[var(--surface)] p-6 hover:border-[var(--primary)] sm:col-span-2"
                  >
                    <span className="font-semibold">Admin dashboard</span>
                    <ArrowRight size={18} />
                  </Link>
                )}
              </section>
            </div>
          )
          : (
            <section className="mt-8 grid border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-[1fr_0.8fr]">
              <div className="p-7 sm:p-10">
                <span className="grid size-12 place-items-center bg-[var(--surface-muted)] text-[var(--primary)]">
                  <UserRound size={22} />
                </span>
                <h2 className="mt-6 font-serif text-3xl">
                  Make yourself at home.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-7 text-[var(--foreground-muted)]">
                  Sign in to view your order history, or create an account to
                  make future checkouts simpler.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/login?from=%2Faccount"
                    className="inline-flex min-h-12 items-center gap-3 bg-[var(--primary)] px-6 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
                  >
                    Sign in <ArrowRight size={16} />
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex min-h-12 items-center border border-[var(--border-strong)] px-6 text-sm font-semibold hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  >
                    Create account
                  </Link>
                </div>
              </div>
              <div className="flex flex-col justify-center border-t border-[var(--border)] bg-[var(--surface-muted)] p-7 sm:p-10 lg:border-l lg:border-t-0">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                  Your account, in one place
                </h3>
                <ul className="mt-5 space-y-4 text-sm leading-6 text-[var(--foreground-muted)]">
                  <li className="flex items-start gap-3">
                    <Package
                      size={17}
                      className="mt-0.5 shrink-0 text-[var(--primary)]"
                    />{" "}
                    Keep your orders and delivery updates together.
                  </li>
                  <li className="flex items-start gap-3">
                    <ShoppingBag
                      size={17}
                      className="mt-0.5 shrink-0 text-[var(--primary)]"
                    />{" "}
                    Pick up where you left off when you shop again.
                  </li>
                </ul>
              </div>
            </section>
          )}
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Logout"
        description="Are you sure you want to log out?"
        confirmText="Yes"
        cancelText="No"
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
