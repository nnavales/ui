import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cx } from "./internal.js";

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & {
  className?: string;
};

/**
 * CSS-only switch. State comes from the native `checked` property, so
 * no `aria-checked` is rendered. Renders the bare input.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      type="checkbox"
      role="switch"
      className={cx("switch", className)}
      {...rest}
    />
  );
});
