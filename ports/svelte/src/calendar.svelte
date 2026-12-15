<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    CalendarChangeDetail,
    CalendarController,
    CalendarFocusMoveDetail,
    CalendarHoverDetail,
    CalendarMode,
    CalendarNavigateDetail,
    CalendarSettings,
  } from "../../../system/dist/esm/components/calendar/calendar.js";

  export type {
    CalendarChangeDetail,
    CalendarController,
    CalendarFocusMoveDetail,
    CalendarHoverDetail,
    CalendarMode,
    CalendarNavigateDetail,
    CalendarSettings,
  };

  export type CalendarLocale = "en" | "es";
  export type CalendarDateValue = string | Date | null | undefined;

  export interface CalendarProps extends Omit<HTMLAttributes, "class" | "defaultValue"> {
    /** Controlled selected date key (`YYYY-MM-DD`). Synced through the engine when changed. */
    value?: string | null;
    defaultValue?: string | null;
    mode?: CalendarMode;
    min?: CalendarDateValue;
    max?: CalendarDateValue;
    locale?: CalendarLocale;
    label?: string;
    onChange?: (detail: CalendarChangeDetail) => void;
    onNavigate?: (detail: CalendarNavigateDetail) => void;
    onHover?: (detail: CalendarHoverDetail) => void;
    onFocusMove?: (detail: CalendarFocusMoveDetail) => void;
    controller?: ElementController<CalendarController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Calendar as CalendarEngine } from "../../../system/dist/esm/components/calendar/calendar.js";
  import { untrack } from "svelte";
  import { cx } from "./internal.js";

  let {
    value,
    defaultValue,
    mode,
    min,
    max,
    locale,
    label,
    onChange,
    onNavigate,
    onHover,
    onFocusMove,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: CalendarProps = $props();

  const dateKey = (input: CalendarDateValue): string | undefined =>
    input == null ? undefined : typeof input === "string" ? input : CalendarEngine.date.key(input);

  const minKey = $derived(dateKey(min));
  const maxKey = $derived(dateKey(max));

  let host: HTMLDivElement | null = $state(null);
  let engineController: CalendarController | undefined;
  let selectedKey: string | null = untrack(() => value ?? defaultValue ?? null);
  let handlers = untrack(() => ({ onChange, onNavigate, onHover, onFocusMove }));

  $effect.pre(() => {
    handlers = { onChange, onNavigate, onHover, onFocusMove };
  });

  $effect(() => {
    if (!host) return;
    const controllerInstance = CalendarEngine.mount(host, {
      mode,
      min: minKey,
      max: maxKey,
      locale,
      label,
    });
    engineController = controllerInstance;
    controller = controllerInstance;

    const selected = selectedKey ? CalendarEngine.date.parseKey(selectedKey) : null;
    controllerInstance.render({
      view: selected
        ? new Date(selected.getFullYear(), selected.getMonth(), 1)
        : CalendarEngine.date.today(),
      selected: selected ? { start: selected, end: selected } : { start: null, end: null },
      focusDate: selected,
    });

    const subscriptions: [string, EventListener][] = [
      [
        "calendarchange",
        (event) => {
          if (event instanceof CustomEvent) handlers.onChange?.(event.detail as CalendarChangeDetail);
        },
      ],
      [
        "calendarnavigate",
        (event) => {
          if (event instanceof CustomEvent) handlers.onNavigate?.(event.detail as CalendarNavigateDetail);
        },
      ],
      [
        "calendarhover",
        (event) => {
          if (event instanceof CustomEvent) handlers.onHover?.(event.detail as CalendarHoverDetail);
        },
      ],
      [
        "calendarfocusmove",
        (event) => {
          if (event instanceof CustomEvent) handlers.onFocusMove?.(event.detail as CalendarFocusMoveDetail);
        },
      ],
    ];
    subscriptions.forEach(([name, listener]) => host?.addEventListener(name, listener));

    return () => {
      subscriptions.forEach(([name, listener]) => host?.removeEventListener(name, listener));
      selectedKey = controllerInstance.getValue();
      controllerInstance.destroy();
      controllerInstance.element.remove();
      engineController = undefined;
      controller = undefined;
    };
  });

  $effect(() => {
    if (value === undefined || !engineController) return;
    if (engineController.getValue() !== value) engineController.setValue(value);
  });
</script>

<div
  bind:this={host}
  class={cx("calendar-basic", className)}
  data-calendar=""
  data-value={value ?? defaultValue ?? undefined}
  data-min={minKey}
  data-max={maxKey}
  data-mode={mode}
  lang={locale}
  {...rest}
></div>
