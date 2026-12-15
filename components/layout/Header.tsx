"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

import { useCartStore } from "@/stores/cart.store";

const navItems = [
  { href: "/", label: "Shop", isHome: true },
  { href: "/products", label: "Products" },
  { href: "/orders", label: "Orders" },
];

export default function Header() {
  const pathname = usePathname();
  const items = useCartStore((state) => state.items);
  const cartCount = items.length;
  const quantityItemInCart = items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const previousQuantityItemInCart = useRef(quantityItemInCart);
  const [cartShake, setCartShake] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const menu = mobileMenuRef.current;
    const menuToggle = menuToggleRef.current;
    const getFocusableItems = () =>
      menu?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");

    getFocusableItems()?.[0]?.focus();

    function keepFocusInsideMenu(event: KeyboardEvent) {
      if (event.key !== "Tab") return;

      const focusableItems = getFocusableItems();
      if (!focusableItems?.length) return;

      const first = focusableItems[0];
      const last = focusableItems[focusableItems.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", keepFocusInsideMenu);
    return () => {
      document.removeEventListener("keydown", keepFocusInsideMenu);
      menuToggle?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (quantityItemInCart > previousQuantityItemInCart.current) {
      setCartShake(true);
      const timer = setTimeout(() => setCartShake(false), 600);
      previousQuantityItemInCart.current = quantityItemInCart;
      return () => clearTimeout(timer);
    }
    previousQuantityItemInCart.current = quantityItemInCart;
  }, [quantityItemInCart]);

  function isCurrentPage(href: string, isHome = false) {
    return isHome
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMenus() {
    setMenuOpen(false);
  }

  const desktopNavigation = (
    <>
      {navItems.map((item) => {
        const current = isCurrentPage(item.href, item.isHome);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={`group relative inline-flex min-h-11 items-center whitespace-nowrap text-[15px] font-medium transition-colors hover:text-foreground focus-visible:outline-primary ${
              current ? "text-foreground" : "text-foreground-muted"
            }`}
          >
            {item.label}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary transition-transform duration-150 ${
                current ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
              }`}
            />
          </Link>
        );
      })}

      <Link
        href="/account"
        aria-current={isCurrentPage("/account") ? "page" : undefined}
        className={`group relative inline-flex min-h-11 items-center whitespace-nowrap text-[15px] font-medium transition-colors hover:text-foreground focus-visible:outline-primary ${
          isCurrentPage("/account")
            ? "text-foreground"
            : "text-foreground-muted"
        }`}
      >
        Account
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary transition-transform duration-150 ${
            isCurrentPage("/account")
              ? "scale-x-100"
              : "scale-x-0 group-hover:scale-x-100"
          }`}
        />
      </Link>
    </>
  );

  return (
    <>
      <header className="nav fixed inset-x-0 top-0 z-50 h-14 border-b border-border bg-surface text-foreground sm:h-[72px]">
        <div className="relative mx-auto flex h-full w-[calc(100%-48px)] max-w-[1312px] items-center justify-between gap-6">
          <a
            href="#top"
            className="sr-only focus:not-sr-only focus:absolute focus:left-0 focus:top-2 focus:z-[70] focus:bg-surface focus:px-4 focus:py-3 focus:text-foreground focus:outline-primary"
          >
            Skip to content
          </a>

          <nav
            aria-label="Main navigation"
            className="hidden h-full flex-1 items-center gap-7 lg:flex"
          >
            {desktopNavigation}
          </nav>

          <Link
            href="/"
            onClick={closeMenus}
            aria-label="Shopora home"
            className="inline-flex shrink-0 items-center gap-2 text-xl font-medium tracking-[-0.04em] text-foreground lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          >
            <span className="shopora-mark" aria-hidden="true" />
            Shopora
          </Link>

          <div className="ml-auto flex shrink-0 items-center gap-3 lg:ml-0">
            <Link
              href="/cart"
              onClick={closeMenus}
              aria-label={`Shopping cart, ${cartCount} products`}
              aria-current={pathname === "/cart" ? "page" : undefined}
              className="hidden min-h-11 items-center gap-3 bg-primary px-6 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-primary sm:inline-flex"
            >
              Cart
              {cartCount > 0 && (
                <span className="min-w-5 text-sm tabular-nums">
                  {cartCount}
                </span>
              )}
              <ArrowRight
                size={17}
                aria-hidden="true"
                className={cartShake ? "animate-cart-shake" : ""}
              />
            </Link>

            <button
              ref={menuToggleRef}
              type="button"
              onClick={() => {
                setMenuOpen((open) => !open);
              }}
              aria-label={menuOpen
                ? "Close navigation menu"
                : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="grid size-11 place-items-center border border-border-strong text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-primary lg:hidden"
            >
              {menuOpen
                ? <X size={20} aria-hidden="true" />
                : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-navigation"
          ref={mobileMenuRef}
          className="fixed inset-0 z-[60] flex min-h-[100svh] flex-col bg-surface text-foreground lg:hidden"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-6 sm:h-[72px]">
            <Link
              href="/"
              onClick={closeMenus}
              className="inline-flex items-center gap-2 text-xl font-medium tracking-[-0.04em]"
            >
              <span className="shopora-mark" aria-hidden="true" />
              Shopora
            </Link>
            <button
              type="button"
              onClick={closeMenus}
              aria-label="Close navigation menu"
              className="grid size-11 place-items-center border border-border-strong transition-colors hover:bg-surface-muted focus-visible:outline-primary"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Mobile navigation"
            className="flex flex-1 flex-col overflow-y-auto px-6 py-6"
          >
            {navItems.map((item) => {
              const current = isCurrentPage(item.href, item.isHome);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  aria-current={current ? "page" : undefined}
                  className="flex min-h-14 items-center justify-between border-b border-border text-xl font-medium transition-colors hover:text-primary"
                >
                  {item.label}
                  {current && (
                    <span
                      className="h-0.5 w-8 bg-primary"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}

            <Link
              href="/account"
              onClick={closeMenus}
              aria-current={isCurrentPage("/account") ? "page" : undefined}
              className="flex min-h-14 items-center justify-between border-b border-border text-xl font-medium transition-colors hover:text-primary"
            >
              Account
              {isCurrentPage("/account") && (
                <span className="h-0.5 w-8 bg-primary" aria-hidden="true" />
              )}
            </Link>

            <Link
              href="/cart"
              onClick={closeMenus}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-6 bg-primary px-6 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-primary"
            >
              View cart
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
