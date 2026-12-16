"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUser,
  updateUser,
  AdminUser,
} from "@/services/admin/user.admin.service";
import {
  getAvailableRoles,
  Role,
} from "@/services/admin/role.admin.service";
import { msg } from "@/lib/messages";
import { getErrorMessage } from "@/lib/api";

type Props = {
  initial?: AdminUser;
  userId?: number;
};

export default function UserForm({ initial, userId }: Props) {
  const router = useRouter();
  const isEdit = !!initial;

  const [fullName, setFullName] = useState(initial?.fullName ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(initial?.roles?.[0] ?? "");
  const [roles, setRoles] = useState<Role[]>([]);
  const [enabled, setEnabled] = useState(initial?.enabled ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getAvailableRoles()
      .then((availableRoles) => {
        setRoles(availableRoles);
        if (!role && availableRoles.length > 0) {
          setRole(availableRoles[0].name);
        }
      })
      .catch(() => setError(msg.loadRolesFailed));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function validate() {
    if (fullName.trim().length < 2 || fullName.trim().length > 100) {
      return msg.fullNameLength;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return msg.invalidEmailFormat;
    }

    if (!isEdit && (password.length < 8 || password.length > 100)) {
      return msg.passwordLength;
    }

    if (isEdit && password && (password.length < 8 || password.length > 100)) {
      return msg.passwordLength;
    }

    if (!role) {
      return msg.selectRole;
    }

    return "";
  }

  async function submit() {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSaving(true);

    try {
      if (isEdit && userId) {
        const response = await updateUser(userId, {
          fullName,
          email,
          enabled,
          roles: [role],
          ...(password ? { password } : {}),
        });
        if (!response.success) {
          setError(response.message);
          return;
        }
      } else {
        await createUser({
          fullName,
          email,
          password,
          enabled,
          roles: [role],
        });
      }
      router.push("/admin/users");
    } catch (err: unknown) {
      setError(getErrorMessage(err) || msg.somethingWentWrong);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {isEdit ? "Edit User" : "Create User"}
        </h1>
        <button
          onClick={() => router.push("/admin/users")}
          className="inline-flex min-h-10 items-center justify-center rounded-control border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Back to list
        </button>
      </div>

      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Full Name</label>
          <input
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
          <input
            type="email"
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            {isEdit ? "New Password" : "Password"}
          </label>
          <input
            type="password"
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
            placeholder={isEdit ? "Leave empty to keep current password" : "Password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors placeholder:text-subtle focus-visible:border-primary focus-visible:outline-none focus-visible:shadow-none"
          >
            {roles.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          Enabled
        </label>

        <div className="flex gap-3">
          <button
            onClick={submit}
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create"}
          </button>
          <button
            onClick={() => router.push("/admin/users")}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Cancel
          </button>
        </div>
      </section>
    </main>
  );
}
