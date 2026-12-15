import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { Accordion as AccordionEngine } from "../../../system/dist/esm/components/accordion/accordion.js";
import type {
  AccordionChangeDetail,
  AccordionController,
} from "../../../system/dist/esm/components/accordion/accordion.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { AccordionChangeDetail, AccordionController };

export type AccordionItem = {
  value?: string;
  trigger: ReactNode;
  content: ReactNode;
  open?: boolean;
  disabled?: boolean;
};

export type AccordionProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  items: readonly AccordionItem[];
  multiple?: boolean;
  /** Controlled open values. Synced through the engine controller when changed. */
  openValue?: readonly string[] | string | null;
  defaultOpenValue?: readonly string[] | string | null;
  onChange?: (detail: AccordionChangeDetail) => void;
  className?: string;
};

const toValueArray = (input: readonly string[] | string | null | undefined): string[] =>
  input === undefined || input === null ? [] : typeof input === "string" ? [input] : [...input];

const sameValues = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((entry) => b.includes(entry));

/**
 * Accordion with engine-owned height animation and ARIA wiring.
 * Initial open state comes from each trigger's `aria-expanded`.
 * The ref exposes the engine controller.
 */
export const Accordion = forwardRef<
  ElementController<AccordionController, HTMLElement>,
  AccordionProps
>(function Accordion(
  { items, multiple = false, openValue, defaultOpenValue, onChange, className, ...rest },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<AccordionController, HTMLElement> | null>(null);

  const structureKey = items
    .map((item) => `${item.value ?? ""}:${item.disabled ? 1 : 0}`)
    .join(",");

  useUiComponent(hostRef, AccordionEngine, {
    events: { accordionchange: onChange },
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
    remountKey: `${structureKey}:${multiple ? 1 : 0}`,
  });

  useIsomorphicLayoutEffect(() => {
    if (openValue === undefined) return;
    const controller = controllerRef.current;
    if (!controller) return;
    const next = toValueArray(openValue);
    if (!sameValues(controller.getValue(), next)) controller.setValue(multiple ? next : next[0] ?? null);
  }, [openValue, multiple]);

  const initialOpen = toValueArray(openValue ?? defaultOpenValue);

  return (
    <div
      ref={hostRef}
      className={cx("accordion", className)}
      data-multiple={multiple || undefined}
      {...rest}
    >
      {items.map((item, index) => {
        const expanded =
          item.open ?? (item.value !== undefined && initialOpen.includes(item.value));
        return (
          <div key={item.value ?? index} className="accordion-item" data-value={item.value}>
            <button
              type="button"
              className="accordion-trigger"
              aria-expanded={expanded}
              disabled={item.disabled}
            >
              {item.trigger}
            </button>
            <div className="accordion-content">{item.content}</div>
          </div>
        );
      })}
    </div>
  );
});
