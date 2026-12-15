import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type KbdProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

/** CSS-only keyboard key hint. */
export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { className, children, ...rest },
  ref,
) {
  return (
    <kbd ref={ref} className={cx("kbd", className)} {...rest}>
      {children}
    </kbd>
  );
});
