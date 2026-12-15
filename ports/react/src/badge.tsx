import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type BadgeTone = "success" | "danger" | "info";

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  /** Renders with `currentColor`, so set the color through `style`. */
  custom?: boolean;
  tone?: BadgeTone;
  className?: string;
  children?: ReactNode;
};

/** CSS-only badge. For a link badge, use a real anchor with class `badge` in markup. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { custom = false, tone, className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx("badge", custom && "badge-custom", tone && `badge-${tone}`, className)}
      {...rest}
    >
      {children}
    </span>
  );
});
