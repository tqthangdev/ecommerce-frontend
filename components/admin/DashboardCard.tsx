import type { ReactNode } from "react";

type Props = {
  title: string;
  value: string;
  icon: ReactNode;
  accentClassName: string;
  iconBackgroundClassName: string;
};

export default function DashboardCard({
  title,
  value,
  icon,
  accentClassName,
  iconBackgroundClassName,
}: Props) {
  return (
    <article className="rounded-card border border-border bg-surface p-5 shadow-card transition-[border-color,box-shadow] duration-150 hover:border-border-strong hover:shadow-md sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-muted">{title}</p>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-control ${iconBackgroundClassName} ${accentClassName}`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-5 break-words text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
        {value}
      </p>
    </article>
  );
}
