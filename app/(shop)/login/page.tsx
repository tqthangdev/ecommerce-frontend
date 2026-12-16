"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";
import { login as loginApi } from "@/lib/auth.service";
import { getErrorMessage } from "@/lib/api";
import { msg } from "@/lib/messages";
import { canAccessAdmin } from "@/lib/permission";

const accountTheme = {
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
  "--focus-ring": "rgb(159 80 55 / 30%)",
} as React.CSSProperties;

function getSafeReturnPath(): string | null {
  if (typeof window === "undefined") return null;

  const from = new URLSearchParams(window.location.search).get("from");
  if (!from || !from.startsWith("/") || from.startsWith("//") || from.includes("\\\\")) {
    return null;
  }

  try {
    const destination = new URL(from, window.location.origin);
    return destination.origin === window.location.origin
      ? destination.pathname + destination.search + destination.hash
      : null;
  } catch {
    return null;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const syncCart = useCartStore((state) => state.syncFromServer);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError(msg.enterEmailPassword);
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await loginApi(email.trim(), password);
      setAuth(data.user, data.accessToken);
      await syncCart();
      router.push(
        getSafeReturnPath() ||
          (canAccessAdmin(data?.user.roles) ? "/admin" : "/"),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={accountTheme}
      className="min-h-[calc(100svh-4.5rem)] bg-[var(--background)] text-[var(--foreground)]"
    >
      <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-[1440px] items-stretch px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.82fr)] lg:px-16 lg:py-16">
        <section
          className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#eae5da] p-10 lg:flex xl:p-14"
          aria-label="Welcome to Shopora"
        >
          <div className="relative z-10 flex items-center gap-3 text-sm font-semibold tracking-wide text-[#5f6258]">
            <span className="grid h-10 w-10 place-items-center bg-[#9f5037] text-white">
              <ShoppingBag size={19} />
            </span>
            SHOPORA
          </div>
          <div className="relative z-10 max-w-xl pb-5">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#9f5037]">
              A considered collection
            </p>
            <h1 className="font-serif text-[clamp(3rem,5vw,5.2rem)] leading-[1.02] tracking-[-0.045em] text-[#292b26]">
              Good to have you back.
            </h1>
            <p className="mt-7 max-w-md text-base leading-8 text-[#62665d]">
              Sign in to pick up where you left off, keep track of your orders
              and make your next visit feel a little easier.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-3 border-t border-[#d5cfc2] pt-5 text-xs text-[#77796f]">
            <ShieldCheck size={16} aria-hidden="true" />
            Your account, orders and saved details in one place.
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full border-[1px] border-[#d5cfc2]"
          >
            <div className="absolute inset-8 rounded-full border border-[#d5cfc2]" />
            <div className="absolute inset-16 rounded-full border border-[#d5cfc2]" />
          </div>
        </section>

        <section
          className="flex items-center justify-center bg-[var(--surface)] px-5 py-10 sm:px-10 lg:px-12 xl:px-16"
          aria-labelledby="login-title"
        >
          <div className="w-full max-w-md">
            <div className="mb-9 lg:hidden">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                SHOPORA
              </p>
            </div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
              Welcome back
            </p>
            <h2
              id="login-title"
              className="font-serif text-4xl tracking-[-0.035em] sm:text-5xl"
            >
              Sign in
            </h2>
            <p className="mt-4 text-sm leading-7 text-[var(--foreground-muted)]">
              Enter your details below to access your Shopora account.
            </p>

            {error && (
              <p
                id="login-error"
                role="alert"
                className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
              >
                {error}
              </p>
            )}

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-subtle)]"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={error ? "login-error" : undefined}
                    placeholder="you@example.com"
                    className="w-full pl-11"
                    disabled={loading}
                  />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="login-password"
                    className="text-sm font-semibold"
                  >
                    Password
                  </label>
                </div>
                <div className="relative">
                  <LockKeyhole
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-subtle)]"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={error ? "login-error" : undefined}
                    placeholder="Enter your password"
                    className="w-full pl-11"
                    disabled={loading}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="group flex min-h-12 w-full items-center justify-center gap-3 bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign in"}
                {!loading && (
                  <ArrowRight
                    size={17}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <p className="mt-8 border-t border-[var(--border)] pt-6 text-center text-sm text-[var(--foreground-muted)]">
              New to Shopora?
              <Link
                href="/register"
                className="ml-2 font-semibold text-[var(--primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--primary-hover)]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
