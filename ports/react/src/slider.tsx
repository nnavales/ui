import { forwardRef, useRef } from "react";
import type { HTMLAttributes } from "react";
import { Slider as SliderEngine } from "../../../system/dist/esm/components/slider/slider.js";
import type {
  SliderChangeDetail,
  SliderController,
} from "../../../system/dist/esm/components/slider/slider.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { SliderChangeDetail, SliderController };

export type SliderProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "defaultValue"> & {
  /** Controlled value: one number per thumb. Synced through the engine when it changes. */
  value?: number | readonly number[];
  defaultValue?: number | readonly number[];
  min?: number;
  max?: number;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  onValueChange?: (detail: SliderChangeDetail) => void;
  className?: string;
};

const toValues = (input: number | readonly number[] | undefined): number[] =>
  input === undefined ? [0] : typeof input === "number" ? [input] : [...input];

const sameValues = (a: readonly number[], b: readonly number[]): boolean =>
  a.length === b.length && a.every((entry, index) => entry === b[index]);

/**
 * Slider whose track, fill and thumbs are built by the engine inside
 * an empty host. The thumb count comes from the initial value arity.
 * The ref exposes the engine controller.
 */
export const Slider = forwardRef<ElementController<SliderController, HTMLElement>, SliderProps>(
  function Slider(
    {
      value,
      defaultValue,
      min = 0,
      max = 100,
      orientation = "horizontal",
      disabled = false,
      onValueChange,
      className,
      ...rest
    },
    ref,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const controllerRef = useRef<ElementController<SliderController, HTMLElement> | null>(null);

    const initialValues = toValues(value ?? defaultValue);

    useUiComponent(hostRef, SliderEngine, {
      events: { sliderchange: onValueChange },
      controllerRef: ref ?? undefined,
      onController: (controller) => {
        controllerRef.current = controller ?? null;
      },
      remountKey: [min, max, orientation, disabled, initialValues.length].join(":"),
    });

    useIsomorphicLayoutEffect(() => {
      if (value === undefined) return;
      const controller = controllerRef.current;
      if (!controller) return;
      const next = toValues(value);
      if (!sameValues(controller.getValue(), next)) controller.setValue(next);
    }, [value]);

    return (
      <div
        ref={hostRef}
        className={cx("slider", className)}
        data-value={initialValues.join(",")}
        data-min={min}
        data-max={max}
        aria-orientation={orientation === "vertical" ? "vertical" : undefined}
        aria-disabled={disabled || undefined}
        {...rest}
      />
    );
  },
);
