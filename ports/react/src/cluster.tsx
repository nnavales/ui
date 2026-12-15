import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type ClusterProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Spacing token step, applied as gap: var(--spacing-{gap}). */
  gap?: number;
  className?: string;
  children?: ReactNode;
};

/** Wrapping horizontal row for related items. */
export const Cluster = forwardRef<HTMLDivElement, ClusterProps>(function Cluster(
  { gap, style, className, children, ...rest },
  ref,
) {
  const mergedStyle: CSSProperties = {
    ...(gap !== undefined ? { gap: `var(--spacing-${gap})` } : {}),
    ...style,
  };
  return (
    <div ref={ref} className={cx("cluster", className)} style={mergedStyle} {...rest}>
      {children}
    </div>
  );
});
