import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type ContainerProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Max width via --width, for example "calc(var(--u) * 80)" or "100%". */
  width?: string;
  className?: string;
  children?: ReactNode;
};

/** Caps width and centers horizontally. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { width, style, className, children, ...rest },
  ref,
) {
  const mergedStyle = {
    ...(width !== undefined ? { "--width": width } : {}),
    ...style,
  } as CSSProperties;
  return (
    <div ref={ref} className={cx("container", className)} style={mergedStyle} {...rest}>
      {children}
    </div>
  );
});
