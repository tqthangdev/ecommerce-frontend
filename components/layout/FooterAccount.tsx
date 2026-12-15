"use client";

import { useState } from "react";
import Link from "next/link";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useAuthStore } from "@/stores/auth.store";
import { canAccessAdmin } from "@/lib/permission";
import { logout as logoutApi } from "@/lib/auth.service";

const linkClass =
  "inline-flex min-h-11 items-center text-left text-base text-foreground-on-dark-muted transition-colors hover:text-foreground-on-dark focus-visible:outline-accent-on-dark";

export default function FooterAccount() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const canAdmin = canAccessAdmin(user?.roles);

  async function confirmLogout() {
    setShowLogoutConfirm(false);

    try {
      await logoutApi();
    } finally {
      logout();
      window.location.href = "/login";
    }
  }

  return (
    <>
      <div>
        <h3 className="mb-4 text-base font-medium text-foreground-on-dark">
          Account
        </h3>

        <ul className="space-y-3">
          {user
            ? (
              <>
                {canAdmin && (
                  <li>
                    <Link href="/admin" className={linkClass}>
                      Admin dashboard
                    </Link>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(true)}
                    className={linkClass}
                  >
                    Log out
                  </button>
                </li>
              </>
            )
            : (
              <>
                <li>
                  <Link href="/login" className={linkClass}>
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/register" className={linkClass}>
                    Create account
                  </Link>
                </li>
              </>
            )}
        </ul>
      </div>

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
