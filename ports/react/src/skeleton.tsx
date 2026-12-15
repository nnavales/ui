import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "./internal.js";

export type SkeletonProps = Omit<HTMLAttributes<HTMLSpanElement>, "className" | "children"> & {
  className?: string;
};

/** CSS-only loading placeholder. Size it through `style` width and height. */
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { className, ...rest },
  ref,
) {
  return <span ref={ref} className={cx("skeleton", className)} {...rest} />;
});
