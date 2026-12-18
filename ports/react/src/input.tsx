import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cx } from "./internal.js";

export type InputSize = "sm" | "md" | "lg";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  /** Visual size. */
  size?: InputSize;
  className?: string;
};

/** CSS-only native input. Invalid styling follows `aria-invalid` or `:user-invalid`, as in markup. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = "md", className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cx("input", size !== "md" && `input-${size}`, className)}
      {...rest}
    />
  );
});
