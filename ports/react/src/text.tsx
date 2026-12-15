import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type TextVariant = "body" | "detail" | "caption";

export type TextProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  variant?: TextVariant;
  as?: "p" | "span";
  className?: string;
  children?: ReactNode;
};

/** Text in the library type scale. */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { variant = "body", as = "p", className, children, ...rest },
  ref,
) {
  const classes = cx(variant, className);
  if (as === "span") {
    return (
      <span ref={ref as never} className={classes} {...rest}>
        {children}
      </span>
    );
  }
  return (
    <p ref={ref as never} className={classes} {...rest}>
      {children}
    </p>
  );
});
