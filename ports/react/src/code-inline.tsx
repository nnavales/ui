import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type CodeInlineProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

/** CSS-only inline code on a subtle surface. */
export const CodeInline = forwardRef<HTMLElement, CodeInlineProps>(function CodeInline(
  { className, children, ...rest },
  ref,
) {
  return (
    <code ref={ref} className={cx("code-inline", className)} {...rest}>
      {children}
    </code>
  );
});
