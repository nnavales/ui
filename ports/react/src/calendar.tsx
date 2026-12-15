import { forwardRef, useRef } from "react";
import type { HTMLAttributes } from "react";
import { Calendar as CalendarEngine } from "../../../system/dist/esm/components/calendar/calendar.js";
import type {
  CalendarChangeDetail,
  CalendarController,
  CalendarFocusMoveDetail,
  CalendarHoverDetail,
  CalendarMode,
  CalendarNavigateDetail,
  CalendarSettings,
} from "../../../system/dist/esm/components/calendar/calendar.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import {
  assignControllerRef,
  cx,
  useIsomorphicLayoutEffect,
} from "./internal.js";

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

export type CalendarProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "defaultValue"> & {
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
  className?: string;
};

const dateKey = (input: CalendarDateValue): string | undefined =>
  input == null ? undefined : typeof input === "string" ? input : CalendarEngine.date.key(input);

/**
 * Calendar fully rendered by the engine inside an empty host.
 * Mount and teardown are owned here rather than through the generic
 * hook: the engine appends its grid element to the host and its
 * destroy does not remove it, so cleanup removes it explicitly.
 * That keeps StrictMode remounts from stacking duplicate grids.
 * The ref exposes the engine controller.
 */
export const Calendar = forwardRef<
  ElementController<CalendarController, HTMLElement>,
  CalendarProps
>(function Calendar(
  {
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
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<CalendarController, HTMLElement> | null>(null);
  const selectedRef = useRef<string | null>(value ?? defaultValue ?? null);
  const handlersRef = useRef({ onChange, onNavigate, onHover, onFocusMove });

  useIsomorphicLayoutEffect(() => {
    handlersRef.current = { onChange, onNavigate, onHover, onFocusMove };
  });

  const minKey = dateKey(min);
  const maxKey = dateKey(max);
  const structureKey = `${mode ?? ""}:${minKey ?? ""}:${maxKey ?? ""}:${locale ?? ""}:${label ?? ""}`;

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const controller = CalendarEngine.mount(host, {
      mode,
      min: minKey,
      max: maxKey,
      locale,
      label,
    });
    const selected = selectedRef.current ? CalendarEngine.date.parseKey(selectedRef.current) : null;
    controller.render({
      view: selected
        ? new Date(selected.getFullYear(), selected.getMonth(), 1)
        : CalendarEngine.date.today(),
      selected: selected ? { start: selected, end: selected } : { start: null, end: null },
      focusDate: selected,
    });
    controllerRef.current = controller;
    assignControllerRef(ref ?? undefined, controller);

    const subscriptions: [string, EventListener][] = [
      [
        "calendarchange",
        (event) => {
          if (event instanceof CustomEvent) handlersRef.current.onChange?.(event.detail as CalendarChangeDetail);
        },
      ],
      [
        "calendarnavigate",
        (event) => {
          if (event instanceof CustomEvent) handlersRef.current.onNavigate?.(event.detail as CalendarNavigateDetail);
        },
      ],
      [
        "calendarhover",
        (event) => {
          if (event instanceof CustomEvent) handlersRef.current.onHover?.(event.detail as CalendarHoverDetail);
        },
      ],
      [
        "calendarfocusmove",
        (event) => {
          if (event instanceof CustomEvent) handlersRef.current.onFocusMove?.(event.detail as CalendarFocusMoveDetail);
        },
      ],
    ];
    subscriptions.forEach(([name, listener]) => host.addEventListener(name, listener));

    return () => {
      subscriptions.forEach(([name, listener]) => host.removeEventListener(name, listener));
      selectedRef.current = controller.getValue();
      controller.destroy();
      controller.element.remove();
      controllerRef.current = null;
      assignControllerRef(ref ?? undefined, null);
    };
    // Structural props are mount settings for the engine. `value` is
    // handled by the sync effect below and intentionally excluded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [structureKey]);

  useIsomorphicLayoutEffect(() => {
    if (value === undefined) return;
    const controller = controllerRef.current;
    if (controller && controller.getValue() !== value) controller.setValue(value);
  }, [value]);

  return (
    <div
      ref={hostRef}
      className={cx("calendar-basic", className)}
      data-calendar=""
      data-value={value ?? defaultValue ?? undefined}
      data-min={minKey}
      data-max={maxKey}
      data-mode={mode}
      lang={locale}
      {...rest}
    />
  );
});
