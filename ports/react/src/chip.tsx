import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type ChipTone = "default" | "accent" | "success" | "danger";

export type ChipProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  tone?: ChipTone;
  className?: string;
  children?: ReactNode;
};

/** CSS-only small mono label, used for types, tokens and status markers. */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
  { tone = "default", className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx("chip", tone !== "default" && `chip-${tone}`, className)}
      {...rest}
    >
      {children}
    </span>
  );
});
