"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Store, LogOut } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { logout as logoutApi } from "@/lib/auth.service";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function Topbar() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  function handleLogout() {
    setMenuOpen(false);
    setShowLogoutConfirm(true);
  }

  async function confirmLogout() {
    setShowLogoutConfirm(false);
    try {
      await logoutApi();
    } finally {
      logout();
      window.location.href = "/login";
    }
  }

  function cancelLogout() {
    setShowLogoutConfirm(false);
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "";

  return (
    <>
      <header className="relative z-40 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:h-20 sm:px-6 lg:px-8">
        <div />
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-control border border-primary bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Store size={16} aria-hidden="true" />
            <span>View shop</span>
          </Link>

          <div className="relative z-50" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Open account menu"
              className="flex size-10 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {initials}
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-50 mt-3 w-56 overflow-hidden rounded-dialog border border-border bg-surface text-foreground shadow-popover"
              >
                <div className="border-b border-border px-4 py-3">
                  <p className="truncate text-sm font-medium">{user?.name}</p>
                  <p className="truncate text-xs text-muted">{user?.email}</p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex min-h-11 w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-danger transition-colors hover:bg-danger-surface focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-danger"
                >
                  <LogOut size={16} aria-hidden="true" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={showLogoutConfirm}
        title="Confirm Logout"
        description="Are you sure you want to log out?"
        confirmText="Yes"
        cancelText="No"
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
      />
    </>
  );
}
