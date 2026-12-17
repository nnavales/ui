import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type CalloutTone = "info" | "success" | "warning" | "danger";

export type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  tone?: CalloutTone;
  title?: ReactNode;
  icon?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** CSS-only callout notice with optional icon and title. */
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(function Callout(
  { tone = "info", title, icon, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} role="note" className={cx("callout", tone !== "info" && `callout-${tone}`, className)} {...rest}>
      {icon ? <span className="callout-icon" aria-hidden="true">{icon}</span> : null}
      <div className="callout-body">
        {title ? <p className="callout-title">{title}</p> : null}
        {children}
      </div>
    </div>
  );
});
