import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type StackProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Optional gap. Use any spacing token. */
  gap?: number;
  /** Additional CSS classes. */
  className?: string;
  children?: ReactNode;
};

/** Vertical flex layout utility. The container owns the spacing. */
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { gap, style, className, children, ...rest },
  ref,
) {
  const mergedStyle = {
    ...(gap !== undefined ? { "--stack-gap": `var(--spacing-${gap})` } : {}),
    ...style,
  } as CSSProperties;
  return (
    <div ref={ref} className={cx("stack", className)} style={mergedStyle} {...rest}>
      {children}
    </div>
  );
});
