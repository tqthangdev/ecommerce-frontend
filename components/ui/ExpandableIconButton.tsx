"use client";

import { ComponentPropsWithoutRef, forwardRef, ReactNode } from "react";
import Link from "next/link";

type CommonProps = {
  icon: ReactNode;
  label: string;
  expandedWidthClass?: string;
  collapsedWidthClass?: string;
  durationClass?: string;
  transitionClass?: string;
  disabled?: boolean;
  className?: string;
  title?: string;
};

type ButtonVariantProps =
  & CommonProps
  & Omit<ComponentPropsWithoutRef<"button">, keyof CommonProps>
  & {
    as?: "button";
    href?: never;
  };

type LinkVariantProps =
  & CommonProps
  & Omit<ComponentPropsWithoutRef<typeof Link>, keyof CommonProps>
  & {
    as: "link";
    href: string;
  };

type Props = ButtonVariantProps | LinkVariantProps;

const ExpandableIconButton = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  Props
>(function ExpandableIconButton(props, ref) {
  const { as, href, ...variantProps } = props;
  const {
    icon,
    label,
    expandedWidthClass = "hover:w-32",
    collapsedWidthClass = "w-10",
    durationClass = "duration-300",
    transitionClass = "transition-[width] ease-out",
    disabled,
    className = "",
    title,
    ...rest
  } = variantProps;

  const baseClass = [
    "group relative inline-flex h-10 items-center overflow-hidden rounded-pill bg-primary px-3 text-primary-foreground",
    collapsedWidthClass,
    expandedWidthClass,
    transitionClass,
    durationClass,
    disabled
      ? "pointer-events-none cursor-not-allowed opacity-50"
      : "hover:bg-primary-hover",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {/* icon */}
      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
        {icon}
      </span>

      {/* label */}
      <span className="
          whitespace-nowrap
          opacity-0
          -translate-x-0
          transition-all
          duration-200
          ease-out
          group-hover:translate-x-2
          group-hover:opacity-100
        ">
        {label}
      </span>
    </>
  );

  if (as === "link") {
    const { onClick, ...linkProps } = rest as Omit<
      ComponentPropsWithoutRef<typeof Link>,
      keyof CommonProps
    >;

    return (
      <Link
        {...linkProps}
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        title={title ?? label}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : linkProps.tabIndex}
        className={baseClass}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
      >
        {content}
      </Link>
    );
  }

  const {
    type = "button",
    onClick,
    ...buttonProps
  } = rest as ButtonVariantProps;

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      title={title ?? label}
      className={baseClass}
      onClick={onClick}
      {...buttonProps}
    >
      {content}
    </button>
  );
});

export default ExpandableIconButton;
