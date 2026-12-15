import { forwardRef, useRef } from "react";
import type { HTMLAttributes } from "react";
import { DatePicker as DatePickerEngine } from "../../../system/dist/esm/components/date-picker/date-picker.js";
import type {
  DatePickerChangeDetail,
  DatePickerController,
  DatePickerOptions,
  PickerValue,
  ValueInput,
} from "../../../system/dist/esm/components/date-picker/date-picker.js";
import { Popover as PopoverEngine } from "../../../system/dist/esm/components/popover/popover.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect } from "./internal.js";

export type {
  DatePickerChangeDetail,
  DatePickerController,
  PickerValue,
  ValueInput,
};
export type { DatePickerOptions };

export type DatePickerProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Controlled value. Synced through the engine controller when changed. */
  value?: ValueInput;
  defaultValue?: ValueInput;
  mode?: "single" | "range";
  format?: string;
  min?: string | Date | null;
  max?: string | Date | null;
  locale?: "en" | "es";
  presets?: boolean;
  label?: string;
  onValueChange?: (detail: PickerValue) => void;
  className?: string;
};

const serializeValue = (input: ValueInput): string => {
  if (input == null) return "";
  if (typeof input === "string") return input;
  if (input instanceof Date) return toKey(input);
  const start = input.start ? toKeyOrString(input.start) : "";
  const end = input.end ? toKeyOrString(input.end) : "";
  return start && end ? `${start}/${end}` : start;
};

const toKeyOrString = (input: string | Date): string =>
  typeof input === "string" ? input : toKey(input);

const toKey = (date: Date): string => {
  const pad = (part: number): string => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/**
 * Date picker whose trigger, popover and calendar are built by the
 * engine inside an empty container. Structural prop changes rebuild
 * the picker from scratch. The ref exposes the engine controller.
 */
export const DatePicker = forwardRef<
  ElementController<DatePickerController, HTMLElement>,
  DatePickerProps
>(function DatePicker(
  {
    value,
    defaultValue,
    mode,
    format,
    min,
    max,
    locale,
    presets = true,
    label,
    onValueChange,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<DatePickerController, HTMLElement> | null>(null);
  const onValueChangeRef = useRef(onValueChange);

  useIsomorphicLayoutEffect(() => {
    onValueChangeRef.current = onValueChange;
  });

  const structureKey = [
    mode ?? "",
    format ?? "",
    min ? toKeyOrString(min) : "",
    max ? toKeyOrString(max) : "",
    locale ?? "",
    presets ? 1 : 0,
    label ?? "",
  ].join(":");

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const controller = DatePickerEngine.mount(host, {
      mode,
      format,
      min,
      max,
      locale,
      presets,
      label,
      value: value ?? defaultValue,
    });
    controllerRef.current = controller;
    if (ref) {
      if (typeof ref === "function") ref(controller);
      else ref.current = controller;
    }

    const onChange = (event: Event): void => {
      if (event instanceof CustomEvent) {
        onValueChangeRef.current?.(event.detail as PickerValue);
      }
    };
    const created = controller?.element;
    created?.addEventListener("datepickerchange", onChange);

    return () => {
      created?.removeEventListener("datepickerchange", onChange);
      if (created) PopoverEngine.destroy(created);
      controller?.destroy();
      created?.remove();
      controllerRef.current = null;
      if (ref) {
        if (typeof ref === "function") ref(null);
        else ref.current = null;
      }
    };
    // Structural props are mount options for the engine. `value` is
    // handled by the sync effect below and intentionally excluded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [structureKey]);

  useIsomorphicLayoutEffect(() => {
    if (value === undefined) return;
    const controller = controllerRef.current;
    if (!controller) return;
    if (controller.getValue().value !== serializeValue(value)) {
      controller.setValue(value);
    }
  }, [value]);

  return <div ref={hostRef} className={cx(className)} {...rest} />;
});
