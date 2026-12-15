import { forwardRef, useRef } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { NativeSelect as NativeSelectEngine } from "../../../system/dist/esm/components/native-select/native-select.js";
import { cx, mergeRefs, useUiComponent } from "./internal.js";

export type NativeSelectSize = "sm" | "md" | "lg";

export type NativeSelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type NativeSelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "className"
> & {
  size?: NativeSelectSize;
  /** Convenience options. When omitted, render `<option>` elements as children. */
  options?: readonly NativeSelectOption[];
  className?: string;
  children?: ReactNode;
};

/**
 * Native select in its layout wrapper. Fully controlled through the
 * usual select props; the engine only marks the wrapper as initialized.
 * The ref is the native `<select>` element.
 */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  function NativeSelect({ size = "md", options, className, children, ...rest }, ref) {
    const selectRef = useRef<HTMLSelectElement | null>(null);

    useUiComponent(selectRef, NativeSelectEngine, {});

    return (
      <div className="native-select-wrapper">
        <select
          ref={mergeRefs(selectRef, ref ?? undefined)}
          className={cx(
            "native-select",
            size !== "md" && `native-select-${size}`,
            className,
          )}
          {...rest}
        >
          {options
            ? options.map((option) => (
                <option key={option.value} value={option.value} disabled={option.disabled}>
                  {option.label}
                </option>
              ))
            : children}
        </select>
      </div>
    );
  },
);
