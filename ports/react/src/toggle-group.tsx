import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { ToggleGroup as ToggleGroupEngine } from "../../../system/dist/esm/components/toggle-group/toggle-group.js";
import type {
  ToggleGroupChangeDetail,
  ToggleGroupController,
} from "../../../system/dist/esm/components/toggle-group/toggle-group.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { ToggleGroupChangeDetail, ToggleGroupController };

export type ToggleGroupItem = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Initial pressed state when neither `value` nor `defaultValue` selects it. */
  pressed?: boolean;
};

export type ToggleGroupSize = "sm" | "md" | "lg";

export type ToggleGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  items: readonly ToggleGroupItem[];
  /** Controlled value. Synced through the engine when it changes. */
  value?: string | null;
  defaultValue?: string | null;
  orientation?: "horizontal" | "vertical";
  size?: ToggleGroupSize;
  onValueChange?: (detail: ToggleGroupChangeDetail) => void;
  className?: string;
};

/**
 * Single-select toggle group. The engine owns `aria-pressed` after
 * mount. The ref exposes the engine controller.
 */
export const ToggleGroup = forwardRef<
  ElementController<ToggleGroupController, HTMLElement>,
  ToggleGroupProps
>(function ToggleGroup(
  {
    items,
    value,
    defaultValue,
    orientation = "horizontal",
    size = "md",
    onValueChange,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<ToggleGroupController, HTMLElement> | null>(
    null,
  );

  const structureKey = items.map((item) => `${item.value}:${item.disabled ? 1 : 0}`).join(",");

  useUiComponent(hostRef, ToggleGroupEngine, {
    events: { togglegroupchange: onValueChange },
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
    remountKey: structureKey,
  });

  useIsomorphicLayoutEffect(() => {
    if (value === undefined) return;
    const controller = controllerRef.current;
    if (controller && controller.getValue() !== value) controller.setValue(value);
  }, [value]);

  const initialValue = value ?? defaultValue ?? null;

  return (
    <div
      ref={hostRef}
      role="group"
      className={cx(
        "toggle-group",
        orientation === "vertical" && "toggle-group-vertical",
        size !== "md" && `toggle-group-${size}`,
        className,
      )}
      {...rest}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className="toggle-group-item"
          data-value={item.value}
          aria-pressed={item.pressed ?? item.value === initialValue}
          disabled={item.disabled}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
});
