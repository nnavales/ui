import { forwardRef, useRef } from "react";
import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { Combobox as ComboboxEngine } from "../../../system/dist/esm/components/combobox/combobox.js";
import type {
  ComboboxChangeDetail,
  ComboboxController,
} from "../../../system/dist/esm/components/combobox/combobox.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { ComboboxChangeDetail, ComboboxController };

export type ComboboxProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  multiple?: boolean;
  disabled?: boolean;
  size?: "sm" | "lg";
  placeholder?: string;
  emptyText?: string;
  /** Controlled value. String for single, string[] for multiple. */
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  inputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "className" | "value" | "onChange" | "placeholder" | "disabled"
  >;
  /** Item markup, composed with `ComboboxItem` and `ComboboxGroup`. */
  children?: ReactNode;
  onValueChange?: (detail: ComboboxChangeDetail) => void;
  className?: string;
};

/**
 * Combobox with engine-owned filtering, chips and clear button.
 * The input and content are pre-rendered in the structure the engine
 * expects, including the chips container in multiple mode, so the
 * engine moves no React nodes. Changing the item set requires a new
 * key on this component. The ref exposes the engine controller.
 */
export const Combobox = forwardRef<
  ElementController<ComboboxController, HTMLElement>,
  ComboboxProps
>(function Combobox(
  {
    multiple = false,
    disabled = false,
    size,
    placeholder,
    emptyText,
    value,
    defaultValue,
    inputProps,
    children,
    onValueChange,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<ComboboxController, HTMLElement> | null>(null);
  const initialValue = useRef(value ?? defaultValue);

  useUiComponent(hostRef, ComboboxEngine, {
    events: { comboboxchange: onValueChange },
    controllerRef: ref ?? undefined,
    remountKey: `${multiple ? 1 : 0}:${size ?? "md"}`,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
  });

  useIsomorphicLayoutEffect(() => {
    if (value === undefined) return;
    const controller = controllerRef.current;
    if (controller) controller.setValue(value as any);
  }, [value]);

  useIsomorphicLayoutEffect(() => {
    if (value !== undefined) return;
    if (initialValue.current == null) return;
    const controller = controllerRef.current;
    if (controller) controller.setValue(initialValue.current as any);
  });

  const input = (
    <input
      className={multiple ? "combobox-chips-input" : "input combobox-input"}
      placeholder={placeholder}
      disabled={disabled}
      {...inputProps}
    />
  );

  return (
    <div
      ref={hostRef}
      className={cx("combobox", size === "sm" ? "combobox-sm" : size === "lg" ? "combobox-lg" : undefined, className)}
      data-multiple={multiple || undefined}
      data-empty-text={emptyText}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      {multiple ? (
        <div className="combobox-chips">{input}</div>
      ) : (
        input
      )}
      <div className="combobox-content">{children}</div>
    </div>
  );
});

export type ComboboxItemProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  value: string;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
};

export const ComboboxItem = forwardRef<HTMLDivElement, ComboboxItemProps>(
  function ComboboxItem(
    { value, selected = false, disabled = false, className, children, ...rest },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cx("combobox-item", className)}
        data-value={value}
        aria-selected={selected || undefined}
        aria-disabled={disabled || undefined}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export type ComboboxGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  label?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export const ComboboxGroup = forwardRef<HTMLDivElement, ComboboxGroupProps>(
  function ComboboxGroup({ label, className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("combobox-group", className)} {...rest}>
        {label ? <div className="combobox-group-label">{label}</div> : null}
        {children}
      </div>
    );
  },
);

export type ComboboxEmptyProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const ComboboxEmpty = forwardRef<HTMLDivElement, ComboboxEmptyProps>(
  function ComboboxEmpty({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("combobox-empty", className)} {...rest}>
        {children}
      </div>
    );
  },
);
