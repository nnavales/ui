import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "./internal.js";

export type SpinnerSize = "sm" | "md" | "lg";

export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  size?: SpinnerSize;
  /** Paints the ring with `currentColor`, so set the color through `style`. */
  custom?: boolean;
  className?: string;
};

/** CSS-only loading spinner with `role="status"`. Add `aria-label` when it needs a name. */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = "md", custom = false, className, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      role="status"
      className={cx(
        "spinner",
        size !== "md" && `spinner-${size}`,
        custom && "spinner-custom",
        className,
      )}
      {...rest}
    />
  );
});
