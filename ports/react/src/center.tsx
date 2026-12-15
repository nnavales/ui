import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type CenterProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Centers in the viewport (min-height 100dvh). */
  screen?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Centers content on both axes. */
export const Center = forwardRef<HTMLDivElement, CenterProps>(function Center(
  { screen = false, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("center", screen && "center-screen", className)} {...rest}>
      {children}
    </div>
  );
});
