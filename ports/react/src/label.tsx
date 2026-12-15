import { forwardRef } from "react";
import type { LabelHTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type LabelProps = Omit<LabelHTMLAttributes<HTMLLabelElement>, "className"> & {
  /** Decorative asterisk. The control itself must carry `required` or `aria-required`. */
  required?: boolean;
  className?: string;
  children?: ReactNode;
};

/** CSS-only label. Associate it with a control through `htmlFor` or by wrapping the control. */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { required = false, className, children, ...rest },
  ref,
) {
  return (
    <label ref={ref} className={cx("label", required && "label-required", className)} {...rest}>
      {children}
    </label>
  );
});
