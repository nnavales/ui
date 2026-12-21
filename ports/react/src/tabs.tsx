import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { Tabs as TabsEngine } from "../../../system/dist/esm/components/tabs/tabs.js";
import type {
  TabsChangeDetail,
  TabsController,
} from "../../../system/dist/esm/components/tabs/tabs.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { TabsChangeDetail, TabsController };

export type TabsItem = {
  value: string;
  label: ReactNode;
  content?: ReactNode;
  count?: ReactNode;
  disabled?: boolean;
};

export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  items: readonly TabsItem[];
  /** Controlled active value. Synced through the engine when changed. */
  value?: string;
  defaultValue?: string;
  /** Accessible name for the tab list. */
  listLabel?: string;
  onValueChange?: (detail: TabsChangeDetail) => void;
  className?: string;
};

/**
 * Tabs with engine-owned roving tabindex and panel visibility.
 * The ref exposes the engine controller (`getValue`/`setValue`).
 */
export const Tabs = forwardRef<ElementController<TabsController, HTMLElement>, TabsProps>(
  function Tabs(
    { items, value, defaultValue, listLabel, onValueChange, className, ...rest },
    ref,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const controllerRef = useRef<ElementController<TabsController, HTMLElement> | null>(null);

    const structureKey = items
      .map((item) => `${item.value}:${item.disabled ? 1 : 0}`)
      .join(",");

    useUiComponent(hostRef, TabsEngine, {
      events: { tabschange: onValueChange },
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

    const initialValue =
      value ?? defaultValue ?? items.find((item) => !item.disabled)?.value;

    return (
      <div ref={hostRef} className={cx("tabs", className)} {...rest}>
        <div className="tabs-list" role="tablist" aria-label={listLabel}>
          {items.map((item) => (
            <button
              key={item.value}
              type="button"
              className="tabs-trigger"
              data-value={item.value}
              aria-selected={item.value === initialValue || undefined}
              disabled={item.disabled}
            >
              {item.label}
              {item.count !== undefined ? <span className="tabs-count">{item.count}</span> : null}
            </button>
          ))}
        </div>
        {items.map((item) => (
          <div key={item.value} className="tabs-content" data-value={item.value}>
            {item.content}
          </div>
        ))}
      </div>
    );
  },
);
