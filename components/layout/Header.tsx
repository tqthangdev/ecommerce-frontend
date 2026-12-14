"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  ShoppingCart,
  User,
} from "lucide-react";

import { useCartStore } from "@/stores/cart.store";
import { useAuthStore } from "@/stores/auth.store";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { logout as logoutApi } from "@/lib/auth.service";
import { canAccessAdmin } from "@/lib/permission";

export default function Header() {
  const pathname = usePathname();
  const items = useCartStore((state) => state.items);
  const cartCount = items.length;
  const quantityItemInCart = items.reduce((sum, item) => sum + item.quantity, 0);
  const previousQuantityItemInCart = useRef(quantityItemInCart);
  const [cartShake, setCartShake] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const canAdmin = canAccessAdmin(user?.roles);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (quantityItemInCart > previousQuantityItemInCart.current) {
      setCartShake(true);
      const timer = setTimeout(() => setCartShake(false), 600);
      previousQuantityItemInCart.current = quantityItemInCart;
      return () => clearTimeout(timer);
    }
    previousQuantityItemInCart.current = quantityItemInCart;
  }, [quantityItemInCart]);

  const initials = user?.name
    ? user.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()
    : "";

  async function confirmLogout() {
    setShowLogoutConfirm(false);
    setMenuOpen(false);
    try {
      await logoutApi();
    } finally {
      logout();
      window.location.href = "/login";
    }
  }

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${pathname === href || (href !== "/" && pathname.startsWith(href)) ? "text-blue-700" : "text-slate-600 hover:text-slate-950"}`;

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_2px_12px_rgb(15_23_42/3%)] backdrop-blur">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-5 px-4 sm:px-6">
          <Link href="/" className="shrink-0 text-2xl font-black tracking-tight text-slate-950">
            Shopora<span className="text-blue-700">.</span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-4 sm:gap-7">
            <Link href="/products" className={navLinkClass("/products")}>Products</Link>
            <Link href="/cart" aria-label={`Shopping cart, ${cartCount} products`} className="relative rounded-xl p-2 text-slate-700 transition hover:bg-slate-100 hover:text-slate-950">
              <ShoppingCart size={21} className={cartShake ? "animate-cart-shake" : ""} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-blue-700 px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-label="Open account menu"
                  className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white transition hover:bg-blue-700"
                >
                  {initials}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-3 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl">
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <div className="p-1.5">
                      {canAdmin && (
                        <Link href="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-slate-50">
                          <LayoutDashboard size={16} /> Admin Dashboard
                        </Link>
                      )}
                      <Link href="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-slate-50">
                        <ShoppingBag size={16} /> My Orders
                      </Link>
                      <button type="button" onClick={() => { setMenuOpen(false); setShowLogoutConfirm(true); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50">
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" aria-label="Sign in" className="rounded-xl p-2 text-slate-700 transition hover:bg-slate-100 hover:text-slate-950">
                <User size={21} />
              </Link>
            )}
          </nav>
        </div>
      </header>

      <ConfirmDialog
        open={showLogoutConfirm}
        title="Confirm Logout"
        description="Are you sure you want to log out?"
        confirmText="Yes"
        cancelText="No"
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </>
  );
}
