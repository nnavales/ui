import { createComponent, type ComponentController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";

export type TabsController = ComponentController;
export type TabsChangeDetail = { value: string };

let uid = 0;

function mount(tabs: HTMLElement): TabsController {
  const list = tabs.querySelector<HTMLElement>(".tabs-list");
  const triggers = Array.from(tabs.querySelectorAll<HTMLButtonElement>(".tabs-trigger"));
  const panels = Array.from(tabs.querySelectorAll<HTMLElement>(".tabs-content"));
  const listeners: Array<() => void> = [];
  const vertical = tabs.classList.contains("tabs-vertical");

  const triggerValue = (trigger: HTMLButtonElement): string | undefined => {
    const value = trigger.dataset.value;
    return value === "" || value === undefined ? undefined : value;
  };

  const panelFor = (value: string): HTMLElement | undefined =>
    panels.find((panel) => panel.dataset.value === value);

  const triggerFor = (value: string): HTMLButtonElement | undefined =>
    triggers.find((trigger) => triggerValue(trigger) === value);

  const activate = (value: string | undefined, emitEvent = true): void => {
    if (value === undefined) return;
    const trigger = triggerFor(value);
    const panel = panelFor(value);
    if (!trigger || !panel || trigger.disabled) return;

    triggers.forEach((entry) => {
      const active = entry === trigger;
      entry.setAttribute("aria-selected", String(active));
      entry.tabIndex = active ? 0 : -1;
    });

    panels.forEach((entry) => {
      const active = entry === panel;
      entry.hidden = !active;
      entry.tabIndex = active ? 0 : -1;
    });

    if (emitEvent) emit(tabs, "tabschange", { value } satisfies TabsChangeDetail);
  };

  if (list) {
    list.setAttribute("role", "tablist");
    const label = list.getAttribute("aria-label") || tabs.getAttribute("aria-label") || "Tabs";
    list.setAttribute("aria-label", label);
    if (vertical) list.setAttribute("aria-orientation", "vertical");
    else list.removeAttribute("aria-orientation");
  }

  const uidPrefix = `tabs-${++uid}`;
  triggers.forEach((trigger, index) => {
    trigger.setAttribute("role", "tab");
    if (!trigger.id) trigger.id = `${uidPrefix}-tab-${index}`;
    const value = triggerValue(trigger);
    const panel = value ? panelFor(value) : undefined;
    if (panel) {
      if (!panel.id) panel.id = `${uidPrefix}-panel-${index}`;
      trigger.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", trigger.id);
    }

    const onClick = (): void => {
      const next = triggerValue(trigger);
      if (!next || trigger.disabled) return;
      if (!panelFor(next)) return;
      activate(next);
    };
    trigger.addEventListener("click", onClick);
    listeners.push(() => trigger.removeEventListener("click", onClick));
  });

  panels.forEach((panel) => {
    panel.setAttribute("role", "tabpanel");
    const value = panel.dataset.value;
    if (!value) {
      panel.hidden = true;
      panel.tabIndex = -1;
      return;
    }
    const trigger = triggerFor(value);
    if (trigger) panel.setAttribute("aria-labelledby", trigger.id);
    else {
      panel.hidden = true;
      panel.tabIndex = -1;
    }
  });

  const onKeyDown = (event: KeyboardEvent): void => {
    const prevKey = vertical ? "ArrowUp" : "ArrowLeft";
    const nextKey = vertical ? "ArrowDown" : "ArrowRight";
    const isArrow = event.key === prevKey || event.key === nextKey;
    if (!isArrow && event.key !== "Home" && event.key !== "End") return;

    event.preventDefault();
    const available = triggers.filter((trigger) => !trigger.disabled && !!triggerValue(trigger) && !!panelFor(triggerValue(trigger)!));
    if (!available.length) return;

    const current = available.findIndex((trigger) => trigger.getAttribute("aria-selected") === "true");
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = available.length - 1;
    else {
      const step = event.key === nextKey ? 1 : -1;
      next = (current + step + available.length) % available.length;
    }

    const value = triggerValue(available[next]);
    if (!value) return;
    activate(value);
    available[next].focus();
  };

  if (list) {
    list.addEventListener("keydown", onKeyDown);
    listeners.push(() => list.removeEventListener("keydown", onKeyDown));
  }

  const initial = triggers.find((trigger) => trigger.getAttribute("aria-selected") === "true");
  const initialValue = initial ? triggerValue(initial) : undefined;
  const fallback = triggers.find((trigger) => !trigger.disabled && !!triggerValue(trigger) && !!panelFor(triggerValue(trigger)!));
  const fallbackValue = fallback ? triggerValue(fallback) : undefined;
  activate(initialValue ?? fallbackValue, false);

  return {
    destroy(): void {
      for (const remove of listeners) remove();
      listeners.length = 0;
    },
  };
}

export const Tabs = createComponent<HTMLElement, TabsController>(".tabs", mount);
