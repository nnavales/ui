<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    SliderChangeDetail,
    SliderController,
  } from "../../../system/dist/esm/components/slider/slider.js";

  export type { SliderChangeDetail, SliderController };

  export interface SliderProps extends Omit<HTMLAttributes, "class"> {
    /** Controlled value. One number per thumb; use an array for a range. Values can be decimals. */
    value?: number | readonly number[];
    defaultValue?: number | readonly number[];
    min?: number;
    max?: number;
    /** Step increment. When set, values snap to this interval. */
    step?: number;
    orientation?: "horizontal" | "vertical";
    disabled?: boolean;
    onValueChange?: (detail: SliderChangeDetail) => void;
    controller?: ElementController<SliderController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Slider as SliderEngine } from "../../../system/dist/esm/components/slider/slider.js";
  import { untrack } from "svelte";
  import { createUiAction, cx } from "./internal.js";

  let {
    value,
    defaultValue,
    min = 0,
    max = 100,
    step,
    orientation = "horizontal",
    disabled = false,
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: SliderProps = $props();

  const toValues = (input: number | readonly number[] | undefined): number[] =>
    input === undefined ? [0] : typeof input === "number" ? [input] : [...input];
  const sameValues = (a: readonly number[], b: readonly number[]): boolean =>
    a.length === b.length && a.every((entry, index) => entry === b[index]);

  const initialValues = untrack(() => toValues(value ?? defaultValue));
  const structureKey = $derived(
    [min, max, step, orientation, disabled, initialValues.length].join(":"),
  );

  const mount = createUiAction(SliderEngine);

  $effect(() => {
    if (value === undefined || !controller) return;
    const next = toValues(value);
    if (!sameValues(controller.getValue(), next)) controller.setValue(next);
  });
</script>

<div
  class={cx("slider", className)}
  data-value={initialValues.join(",")}
  data-min={min}
  data-max={max}
  data-step={step}
  aria-orientation={orientation === "vertical" ? "vertical" : undefined}
  aria-disabled={disabled || undefined}
  use:mount={{
    events: { sliderchange: onValueChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: structureKey,
  }}
  {...rest}
></div>
