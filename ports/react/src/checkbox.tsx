import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cx } from "./internal.js";

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "className"
> & {
  className?: string;
};

/**
 * CSS-only native checkbox. Renders the bare input; pair it with `Label`
 * for the wrapped-label pattern from the stories. `indeterminate` is a
 * DOM property with no React prop, set it through a ref callback.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { className, ...rest },
  ref,
) {
  return <input ref={ref} type="checkbox" className={cx("checkbox", className)} {...rest} />;
});
