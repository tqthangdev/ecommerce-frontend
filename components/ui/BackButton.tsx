"use client";

import { useRouter } from "next/navigation";

type Props = {
  label?: string;
  path?: string;
  className?: string;
};

export default function BackButton({
  className = "",
  label = "Back",
  path,
}: Props) {
  const router = useRouter();

  function handleClick() {
    if (path) {
      router.push(path);
    } else {
      router.back();
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`rounded-control border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      ← {label}
    </button>
  );
}
