"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";
import { register as registerApi } from "@/lib/auth.service";
import { getErrorMessage } from "@/lib/api";
import { msg } from "@/lib/messages";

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

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const syncCart = useCartStore((state) => state.syncFromServer);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setError(msg.fillAllFields);
      return;
    }
    if (password.length < 8) {
      setError(msg.passwordMin8);
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await registerApi(name.trim(), email.trim(), password);
      setUser(data.user);
      setAccessToken(data.accessToken);
      await syncCart();
      router.push("/");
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
      <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-[1440px] items-stretch px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[minmax(420px,0.82fr)_minmax(0,1fr)] lg:px-16 lg:py-16">
        <section
          className="flex items-center justify-center bg-[var(--surface)] px-5 py-10 sm:px-10 lg:px-12 xl:px-16"
          aria-labelledby="register-title"
        >
          <div className="w-full max-w-md">
            <div className="mb-9 lg:hidden">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                SHOPORA
              </p>
            </div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
              Join the collection
            </p>
            <h1
              id="register-title"
              className="font-serif text-4xl tracking-[-0.035em] sm:text-5xl"
            >
              Create account
            </h1>
            <p className="mt-4 text-sm leading-7 text-[var(--foreground-muted)]">
              A few details are all you need to get started with Shopora.
            </p>

            {error && (
              <p
                id="register-error"
                role="alert"
                className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
              >
                {error}
              </p>
            )}

            <form onSubmit={handleRegister} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Full name
                </label>
                <div className="relative">
                  <UserRound
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-subtle)]"
                  />
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={error ? "register-error" : undefined}
                    placeholder="Your name"
                    className="w-full pl-11"
                    disabled={loading}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="register-email"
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
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={error ? "register-error" : undefined}
                    placeholder="you@example.com"
                    className="w-full pl-11"
                    disabled={loading}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-2 block text-sm font-semibold"
                >
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-subtle)]"
                  />
                  <input
                    id="register-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={100}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={error
                      ? "register-error"
                      : "register-password-hint"}
                    placeholder="At least 8 characters"
                    className="w-full pl-11"
                    disabled={loading}
                  />
                </div>
                <p
                  id="register-password-hint"
                  className="mt-2 text-xs text-[var(--foreground-subtle)]"
                >
                  Use at least 8 characters.
                </p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="group flex min-h-12 w-full items-center justify-center gap-3 bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account…" : "Create account"}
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
              Already have an account?
              <Link
                href="/login"
                className="ml-2 font-semibold text-[var(--primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--primary-hover)]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>

        <section
          className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#eae5da] p-10 lg:flex xl:p-14"
          aria-label="Create your Shopora account"
        >
          <div className="relative z-10 flex items-center gap-3 text-sm font-semibold tracking-wide text-[#5f6258]">
            <span className="grid h-10 w-10 place-items-center bg-[#9f5037] text-white">
              <ShoppingBag size={19} />
            </span>
            SHOPORA
          </div>
          <div className="relative z-10 max-w-xl pb-5">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#9f5037]">
              Make room for good finds
            </p>
            <h2 className="font-serif text-[clamp(3rem,5vw,5.2rem)] leading-[1.02] tracking-[-0.045em] text-[#292b26]">
              A better way to shop starts here.
            </h2>
            <p className="mt-7 max-w-md text-base leading-8 text-[#62665d]">
              Create an account to keep your orders together and make checkout
              simpler on your next visit.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-3 border-t border-[#d5cfc2] pt-5 text-xs text-[#77796f]">
            <ShieldCheck size={16} aria-hidden="true" />
            Your details are used to support your Shopora account.
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full border-[1px] border-[#d5cfc2]"
          >
            <div className="absolute inset-8 rounded-full border border-[#d5cfc2]" />
            <div className="absolute inset-16 rounded-full border border-[#d5cfc2]" />
          </div>
        </section>
      </div>
    </div>
  );
}
