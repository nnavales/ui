import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";

export type AccordionItemOptions = {
 value?: string;
 trigger: string;
 content: string | Node;
 open?: boolean;
 disabled?: boolean;
};

export type AccordionOptions = {
 items?: AccordionItemOptions[];
 multiple?: boolean;
 className?: string;
};

export type AccordionController = ComponentController & {
 open(value: string): void;
 close(value: string): void;
 toggle(value: string): void;
 isOpen(value: string): boolean;
 getValue(): string[];
 setValue(value: string | string[] | null): void;
};
export type AccordionChangeDetail = { item: Element; open: boolean };

type TransitionDone = (event: TransitionEvent) => void;

const reduceMotion = (): boolean =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let uid = 0;

function mount(accordion: HTMLElement): AccordionController {
  const multiple = accordion.hasAttribute("data-multiple");
  const items = Array.from(accordion.querySelectorAll(".accordion-item"));
  const listeners: Array<() => void> = [];
  const pending = new Map<HTMLElement, TransitionDone>();

  const clearPending = (content: HTMLElement): void => {
    const done = pending.get(content);
    if (done) {
      content.removeEventListener("transitionend", done);
      pending.delete(content);
    }
  };

  const setOpen = (item: Element, open: boolean): void => {
    const content = item.querySelector<HTMLElement>(".accordion-content");
    const trigger = item.querySelector<HTMLButtonElement>(".accordion-trigger");
    if (!content) return;

    if (open) {
      clearPending(content);
      item.setAttribute("data-open", "");
      content.inert = false;
      content.removeAttribute("aria-hidden");
      if (reduceMotion()) {
        content.style.height = "auto";
      } else {
        content.style.height = `${content.scrollHeight}px`;
        const done: TransitionDone = (event) => {
          if (event.propertyName !== "height") return;
          clearPending(content);
          content.style.height = "auto";
        };
        pending.set(content, done);
        content.addEventListener("transitionend", done);
      }
    } else {
      clearPending(content);
      if (content.style.height === "auto") {
        content.style.height = `${content.scrollHeight}px`;
        void content.offsetHeight;
      }
      content.style.height = "0px";
      content.inert = true;
      content.setAttribute("aria-hidden", "true");
      item.removeAttribute("data-open");
    }

    if (trigger) trigger.setAttribute("aria-expanded", String(open));
  };

  items.forEach((item) => {
    const trigger = item.querySelector<HTMLButtonElement>(".accordion-trigger");
    const content = item.querySelector<HTMLElement>(".accordion-content");
    if (!trigger) return;

    const disabled = trigger.disabled;
    const open = trigger.getAttribute("aria-expanded") === "true";
    trigger.setAttribute("aria-expanded", String(open));
    if (open) item.setAttribute("data-open", "");
    else item.removeAttribute("data-open");

    if (content) {
      const id = ++uid;
      if (!trigger.id) trigger.id = `accordion-trigger-${id}`;
      if (!content.id) content.id = `accordion-content-${id}`;
      trigger.setAttribute("aria-controls", content.id);
      content.setAttribute("role", "region");
      content.setAttribute("aria-labelledby", trigger.id);
      content.inert = !open;
      if (!open) {
        content.setAttribute("aria-hidden", "true");
        content.style.height = "0px";
      } else {
        content.removeAttribute("aria-hidden");
        content.style.height = "auto";
      }
    }

    if (disabled) return;

    const onClick = (): void => {
      const nextOpen = !item.hasAttribute("data-open");

      if (nextOpen && !multiple) {
        items.forEach((other) => {
          if (other !== item) setOpen(other, false);
        });
      }

      setOpen(item, nextOpen);
      emit(accordion, "accordionchange", { item, open: nextOpen } satisfies AccordionChangeDetail);
    };
    trigger.addEventListener("click", onClick);
    listeners.push(() => trigger.removeEventListener("click", onClick));
  });

  const valueOf = (item: Element): string => {
    const data = (item as HTMLElement).dataset.value;
    return data ?? String(items.indexOf(item));
  };

  const itemOf = (value: string): Element | undefined =>
    items.find((item) => valueOf(item) === value);

  const update = (item: Element, open: boolean): void => {
    if (open && !multiple) {
      items.forEach((other) => {
        if (other !== item) setOpen(other, false);
      });
    }
    setOpen(item, open);
    emit(accordion, "accordionchange", { item, open } satisfies AccordionChangeDetail);
  };

  return {
    open(value: string): void {
      const item = itemOf(value);
      if (item) update(item, true);
    },
    close(value: string): void {
      const item = itemOf(value);
      if (item) update(item, false);
    },
    toggle(value: string): void {
      const item = itemOf(value);
      if (item) update(item, !item.hasAttribute("data-open"));
    },
    isOpen(value: string): boolean {
      return Boolean(itemOf(value)?.hasAttribute("data-open"));
    },
    getValue(): string[] {
      return items.filter((item) => item.hasAttribute("data-open")).map(valueOf);
    },
    setValue(value: string | string[] | null): void {
      const values = value == null ? [] : Array.isArray(value) ? value : [value];
      items.forEach((item) => {
        const shouldOpen = values.includes(valueOf(item));
        if (shouldOpen) update(item, true);
        else if (item.hasAttribute("data-open")) update(item, false);
      });
    },
    destroy(): void {
      for (const remove of listeners) remove();
      listeners.length = 0;
      for (const [content, done] of pending) content.removeEventListener("transitionend", done);
      pending.clear();
    },
  };
}

const component = createComponent<HTMLElement, AccordionController>(".accordion", mount);

export type AccordionApi = ComponentApi<HTMLElement, AccordionController> & {
  create(options?: AccordionOptions): HTMLElement;
  mount(container: HTMLElement | null, options?: AccordionOptions): ElementController<AccordionController> | null;
};

function create(options: AccordionOptions = {}): HTMLElement {
  const root = document.createElement("div");
  root.className = "accordion" + (options.className ? ` ${options.className}` : "");
  if (options.multiple) root.setAttribute("data-multiple", "");
  for (const [index, entry] of (options.items ?? []).entries()) {
    const item = document.createElement("div");
    item.className = "accordion-item";
    item.dataset.value = entry.value ?? String(index);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "accordion-trigger";
    trigger.textContent = entry.trigger;
    trigger.disabled = Boolean(entry.disabled);
    trigger.setAttribute("aria-expanded", String(Boolean(entry.open)));
    const content = document.createElement("div");
    content.className = "accordion-content";
    if (entry.content instanceof Node) content.append(entry.content);
    else content.textContent = entry.content;
    item.append(trigger, content);
    root.append(item);
  }
  return root;
}

function mountElement(container: HTMLElement | null, options: AccordionOptions = {}): ElementController<AccordionController> | null {
  if (!container) return null;
  const el = create(options);
  container.appendChild(el);
  return component.init(el)[0] ?? null;
}

export const Accordion: AccordionApi = {
  init: component.init,
  of: component.of,
  destroy: component.destroy,
  create,
  mount: mountElement,
};
