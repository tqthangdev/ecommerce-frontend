import { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  loadingText?: string;
};

const variants = {
  primary:
    "border border-primary bg-primary text-primary-foreground hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active",
  secondary:
    "border border-border bg-surface-selected text-foreground hover:border-border-strong hover:bg-surface-muted active:bg-surface-selected",
  outline:
    "border border-border-strong bg-surface text-foreground hover:border-border-strong hover:bg-surface-selected active:bg-surface-muted",
  danger:
    "border border-danger bg-danger text-white hover:border-danger-hover hover:bg-danger-hover active:border-danger-hover active:bg-danger-hover",
  ghost:
    "border border-transparent bg-transparent text-foreground shadow-none hover:bg-surface-selected active:bg-surface-muted",
};

const sizes = {
  sm: "min-h-8 rounded-control px-3 py-1.5 text-xs",
  md: "min-h-10 rounded-control px-4 py-2.5 text-sm",
  lg: "min-h-12 rounded-control px-6 py-3 text-base",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  loading = false,
  loadingText = "Loading",
  disabled,
  ...props
}: Props) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${
        variants[variant]
      } ${sizes[size]} ${className}`}
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={loading ? loadingText : props["aria-label"]}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </button>
  );
}
