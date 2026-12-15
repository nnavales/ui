<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    DatePickerChangeDetail,
    DatePickerController,
    DatePickerOptions,
    PickerValue,
    ValueInput,
  } from "../../../system/dist/esm/components/date-picker/date-picker.js";

  export type {
    DatePickerChangeDetail,
    DatePickerController,
    DatePickerOptions,
    PickerValue,
    ValueInput,
  };

  export interface DatePickerProps extends Omit<HTMLAttributes, "class"> {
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
    controller?: ElementController<DatePickerController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { DatePicker as DatePickerEngine } from "../../../system/dist/esm/components/date-picker/date-picker.js";
  import { Popover as PopoverEngine } from "../../../system/dist/esm/components/popover/popover.js";
  import { untrack } from "svelte";
  import { cx } from "./internal.js";

  let {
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
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: DatePickerProps = $props();

  const toKey = (date: Date): string => {
    const pad = (part: number): string => String(part).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };
  const toKeyOrString = (input: string | Date): string =>
    typeof input === "string" ? input : toKey(input);
  const serializeValue = (input: ValueInput): string => {
    if (input == null) return "";
    if (typeof input === "string") return input;
    if (input instanceof Date) return toKey(input);
    const start = input.start ? toKeyOrString(input.start) : "";
    const end = input.end ? toKeyOrString(input.end) : "";
    return start && end ? `${start}/${end}` : start;
  };

  const initialValue = untrack(() => value ?? defaultValue);

  let host: HTMLDivElement | null = $state(null);
  let engineController: ElementController<DatePickerController, HTMLElement> | null | undefined;
  let latestOnValueChange = untrack(() => onValueChange);

  $effect.pre(() => {
    latestOnValueChange = onValueChange;
  });

  $effect(() => {
    if (!host) return;
    // Structural props read here are tracked: mode, format, min, max,
    // locale, presets and label rebuild the picker when they change.
    const mounted = DatePickerEngine.mount(host, {
      mode,
      format,
      min,
      max,
      locale,
      presets,
      label,
      value: initialValue,
    });
    engineController = mounted;
    controller = mounted ?? undefined;

    const created = mounted?.element;
    const onChange = (event: Event): void => {
      if (event instanceof CustomEvent) {
        latestOnValueChange?.(event.detail as PickerValue);
      }
    };
    created?.addEventListener("datepickerchange", onChange);

    return () => {
      created?.removeEventListener("datepickerchange", onChange);
      if (created) PopoverEngine.destroy(created);
      mounted?.destroy();
      created?.remove();
      engineController = undefined;
      controller = undefined;
    };
  });

  $effect(() => {
    if (value === undefined || !engineController) return;
    if (engineController.getValue().value !== serializeValue(value)) {
      engineController.setValue(value);
    }
  });
</script>

<div bind:this={host} class={cx(className)} {...rest}></div>
