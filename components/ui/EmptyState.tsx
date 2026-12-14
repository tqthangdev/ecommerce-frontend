import Link from "next/link";
import { ReactNode, useId } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <section
      className="py-20 text-center"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      {icon && (
        <div aria-hidden="true" className="mb-4 flex justify-center text-muted">
          {icon}
        </div>
      )}

      <h2 id={titleId} className="text-3xl font-bold text-foreground">
        {title}
      </h2>

      <p id={descriptionId} className="mt-3 text-muted-foreground">
        {description}
      </p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {actionLabel}
        </Link>
      )}
    </section>
  );
}
