import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type GridProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Minimum track size for --grid-min, for example "calc(var(--u) * 80)". */
  min?: string;
  /** Spacing token step, applied as gap: var(--spacing-{gap}). */
  gap?: number;
  /** Cards variant: responsive grid capped at four columns. */
  cards?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Responsive grid utility with intrinsic columns. */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { min, gap, cards = false, style, className, children, ...rest },
  ref,
) {
  const mergedStyle = {
    ...(min !== undefined ? { "--grid-min": min } : {}),
    ...(gap !== undefined ? { gap: `var(--spacing-${gap})` } : {}),
    ...style,
  } as CSSProperties;
  return (
    <div
      ref={ref}
      className={cx(cards ? "grid-cards" : "grid", className)}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </div>
  );
});
