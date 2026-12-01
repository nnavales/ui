import { createComponent, type ComponentController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";

export type AccordionController = ComponentController;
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

    const disabled = item.getAttribute("aria-disabled") === "true" || trigger.disabled;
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

    if (disabled) {
      trigger.disabled = true;
      return;
    }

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

  return {
    destroy(): void {
      for (const remove of listeners) remove();
      listeners.length = 0;
      for (const [content, done] of pending) content.removeEventListener("transitionend", done);
      pending.clear();
    },
  };
}

export const Accordion = createComponent<HTMLElement, AccordionController>(".accordion", mount);
