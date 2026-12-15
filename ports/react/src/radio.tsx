import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cx } from "./internal.js";

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & {
  className?: string;
};

/** CSS-only native radio. Renders the bare input; group radios with a shared `name`. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { className, ...rest },
  ref,
) {
  return <input ref={ref} type="radio" className={cx("radio", className)} {...rest} />;
});
