import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type ButtonVariant = "default" | "ghost" | "destructive" | "action" | "link";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Square padding for an icon-only button. Requires an accessible name such as `aria-label`. */
  icon?: boolean;
  /** Full width. */
  block?: boolean;
  /** Pushes the first and last children to opposite edges. */
  between?: boolean;
  /** Aligns children to the start edge. */
  start?: boolean;
  className?: string;
  children?: ReactNode;
};

/**
 * CSS-only button. Renders a native `<button>` with the library classes;
 * there is no engine to mount. Link-styled buttons should use a real
 * anchor with class `btn btn-link` in markup instead.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant,
    size = "md",
    icon = false,
    block = false,
    between = false,
    start = false,
    type = "button",
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        "btn",
        variant ? `btn-${variant}` : false,
        size !== "md" ? `btn-${size}` : false,
        icon && "btn-icon",
        block && "btn-block",
        between && "btn-between",
        start && "btn-start",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});
