import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type ContainerProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Maximum width, for example "calc(var(--u) * 80)". */
  maxWidth?: string;
  className?: string;
  children?: ReactNode;
};

/** Caps width and centers horizontally. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { maxWidth, style, className, children, ...rest },
  ref,
) {
  const mergedStyle = {
    ...(maxWidth !== undefined ? { "--container-max-width": maxWidth } : {}),
    ...style,
  } as CSSProperties;
  return (
    <div ref={ref} className={cx("container", className)} style={mergedStyle} {...rest}>
      {children}
    </div>
  );
});
