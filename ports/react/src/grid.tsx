import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type GridProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Optional gap. Use any spacing token. */
  gap?: number;
  /** Minimum column width, for example "calc(var(--u) * 80)". */
  minColumnWidth?: string;
  /** Maximum number of columns. */
  maxColumns?: number;
  className?: string;
  children?: ReactNode;
};

/** Responsive grid utility with intrinsic columns. */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { gap, minColumnWidth, maxColumns, style, className, children, ...rest },
  ref,
) {
  const mergedStyle = {
    ...(minColumnWidth !== undefined ? { "--grid-min-column-width": minColumnWidth } : {}),
    ...(gap !== undefined ? { "--grid-gap": `var(--spacing-${gap})` } : {}),
    ...(maxColumns !== undefined ? { "--grid-max-columns": String(maxColumns) } : {}),
    ...style,
  } as CSSProperties;
  return (
    <div ref={ref} className={cx("grid", className)} style={mergedStyle} {...rest}>
      {children}
    </div>
  );
});
