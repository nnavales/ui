import { createComponent, type ComponentApi, type ComponentController, type ElementController, type ValueController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";

export type TabsItemOptions = {
 value: string;
 label: string;
 content?: string | Node;
 count?: string | number;
 disabled?: boolean;
};

export type TabsOptions = {
 items?: TabsItemOptions[];
 value?: string;
 label?: string;
 className?: string;
};

export type TabsController = ComponentController & ValueController<string>;
export type TabsChangeDetail = { value: string };

let uid = 0;

function mount(tabs: HTMLElement): TabsController {
  const list = tabs.querySelector<HTMLElement>(".tabs-list");
  const triggers = Array.from(tabs.querySelectorAll<HTMLButtonElement>(".tabs-trigger"));
  const panels = Array.from(tabs.querySelectorAll<HTMLElement>(".tabs-content"));
  const listeners: Array<() => void> = [];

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

    syncIndicator();
    if (emitEvent) emit(tabs, "tabschange", { value } satisfies TabsChangeDetail);
  };

  if (list) {
    list.setAttribute("role", "tablist");
    const label = list.getAttribute("aria-label") || tabs.getAttribute("aria-label") || t("tabs.label", resolveLocale(tabs).language);
    list.setAttribute("aria-label", label);
    list.removeAttribute("aria-orientation");
  }

  let indicator = list?.querySelector<HTMLElement>(".tabs-indicator") ?? null;
  if (list && !indicator) {
    indicator = document.createElement("span");
    indicator.className = "tabs-indicator";
    indicator.setAttribute("aria-hidden", "true");
    list.append(indicator);
  }

  const syncIndicator = (): void => {
    if (!list || !indicator) return;
    const active = triggers.find((trigger) => trigger.getAttribute("aria-selected") === "true");
    if (!active) {
      indicator.style.width = "0px";
      indicator.style.transform = "translateX(0px)";
      return;
    }
    const listRect = list.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    indicator.style.width = `${rect.width}px`;
    indicator.style.transform = `translateX(${rect.left - listRect.left + list.scrollLeft}px)`;
  };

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
    const isArrow = event.key === "ArrowLeft" || event.key === "ArrowRight";
    if (!isArrow && event.key !== "Home" && event.key !== "End") return;

    event.preventDefault();
    const available = triggers.filter((trigger) => !trigger.disabled && !!triggerValue(trigger) && !!panelFor(triggerValue(trigger)!));
    if (!available.length) return;

    const current = available.findIndex((trigger) => trigger.getAttribute("aria-selected") === "true");
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = available.length - 1;
    else {
      const step = event.key === "ArrowRight" ? 1 : -1;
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

  const onResize = (): void => syncIndicator();
  window.addEventListener("resize", onResize);
  listeners.push(() => window.removeEventListener("resize", onResize));

  const initial = triggers.find((trigger) => trigger.getAttribute("aria-selected") === "true");
  const initialValue = initial ? triggerValue(initial) : undefined;
  const fallback = triggers.find((trigger) => !trigger.disabled && !!triggerValue(trigger) && !!panelFor(triggerValue(trigger)!));
  const fallbackValue = fallback ? triggerValue(fallback) : undefined;
  activate(initialValue ?? fallbackValue, false);

  const activeValue = (): string => {
    const active = triggers.find((trigger) => trigger.getAttribute("aria-selected") === "true");
    return active ? triggerValue(active) ?? "" : "";
  };

  return {
    getValue: activeValue,
    setValue(value: string): void {
      activate(value);
    },
    destroy(): void {
      for (const remove of listeners) remove();
      listeners.length = 0;
    },
  };
}

const component = createComponent<HTMLElement, TabsController>(".tabs", mount);

export type TabsApi = ComponentApi<HTMLElement, TabsController> & {
  create(options?: TabsOptions): HTMLElement;
  mount(container: HTMLElement | null, options?: TabsOptions): ElementController<TabsController> | null;
};

function create(options: TabsOptions = {}): HTMLElement {
  const root = document.createElement("div");
  root.className = "tabs" + (options.className ? ` ${options.className}` : "");
  if (options.label) root.setAttribute("aria-label", options.label);
  const list = document.createElement("div");
  list.className = "tabs-list";
  const items = options.items ?? [];
  const initial = options.value ?? items.find((item) => !item.disabled)?.value;
  for (const entry of items) {
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "tabs-trigger";
    trigger.dataset.value = entry.value;
    trigger.textContent = entry.label;
    if (entry.count !== undefined) {
      const count = document.createElement("span");
      count.className = "tabs-count";
      count.textContent = String(entry.count);
      trigger.append(count);
    }
    trigger.disabled = Boolean(entry.disabled);
    trigger.setAttribute("aria-selected", String(entry.value === initial));
    list.append(trigger);

    const panel = document.createElement("div");
    panel.className = "tabs-content";
    panel.dataset.value = entry.value;
    panel.hidden = entry.value !== initial;
    if (entry.content instanceof Node) panel.append(entry.content);
    else if (entry.content) panel.textContent = entry.content;
    root.append(panel);
  }
  root.prepend(list);
  return root;
}

function mountElement(container: HTMLElement | null, options: TabsOptions = {}): ElementController<TabsController> | null {
  if (!container) return null;
  const el = create(options);
  container.appendChild(el);
  return component.init(el)[0] ?? null;
}

export const Tabs: TabsApi = {
  init: component.init,
  of: component.of,
  destroy: component.destroy,
  create,
  mount: mountElement,
};
