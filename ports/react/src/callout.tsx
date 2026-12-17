import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type CalloutTone = "info" | "success" | "warning" | "danger";

export type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Visual tone. */
  tone?: CalloutTone;
  /** Title content. */
  title?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** CSS-only callout notice. */
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(function Callout(
  { tone = "info", title, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} role="note" className={cx("callout", tone !== "info" && `callout-${tone}`, className)} {...rest}>
      {title ? <p className="callout-title">{title}</p> : null}
      {children}
    </div>
  );
});
