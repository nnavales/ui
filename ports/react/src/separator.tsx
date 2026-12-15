import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cx, mergeRefs } from "./internal.js";

export type SeparatorProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  orientation?: "horizontal" | "vertical";
  className?: string;
};

/**
 * CSS-only separator. Without children it renders a plain `<hr>`.
 * With children it renders a ruled `div` with the content centered
 * between the two lines.
 */
export const Separator = forwardRef<HTMLElement, SeparatorProps>(function Separator(
  { orientation = "horizontal", className, children, ...rest },
  ref,
) {
  const classes = cx(
    "separator",
    orientation === "vertical" && "separator-vertical",
    className,
  );
  const orientationProps =
    orientation === "vertical" ? { "aria-orientation": "vertical" as const } : {};

  if (children === undefined || children === null) {
    return (
      <hr
        ref={mergeRefs(ref ?? undefined)}
        className={classes}
        {...orientationProps}
        {...rest}
      />
    );
  }
  return (
    <div
      ref={mergeRefs(ref ?? undefined)}
      role="separator"
      className={classes}
      {...orientationProps}
      {...rest}
    >
      {children}
    </div>
  );
});
