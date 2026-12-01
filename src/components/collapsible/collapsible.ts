import { emit } from "../../internal/dom.js";
import { createComponent, type ComponentController } from "../../internal/component.js";

export type CollapsibleController = ComponentController & {
  setOpen(open: boolean): void;
  toggle(): void;
  isOpen(): boolean;
};

let uid = 0;

export const Collapsible = createComponent<HTMLElement, CollapsibleController>(
  ".collapsible",
  (collapsible) => {
    const trigger = collapsible.querySelector<HTMLElement>(".collapsible-trigger");
    if (!trigger) throw new Error("Collapsible requires a .collapsible-trigger");

    const isOpen = (): boolean => collapsible.hasAttribute("data-open");

    const setOpen = (open: boolean): void => {
      if (open === isOpen()) return;
      collapsible.toggleAttribute("data-open", open);
      trigger.setAttribute("aria-expanded", String(open));
      emit(collapsible, "collapsiblechange", { open });
    };

    const toggle = (): void => setOpen(!isOpen());
    const onClick = (): void => toggle();

    trigger.setAttribute("aria-expanded", String(isOpen()));
    const content = collapsible.querySelector<HTMLElement>(".collapsible-content");
    if (content) {
      const id = ++uid;
      if (!trigger.id) trigger.id = `collapsible-trigger-${id}`;
      if (!content.id) content.id = `collapsible-content-${id}`;
      trigger.setAttribute("aria-controls", content.id);
      content.setAttribute("role", "region");
      content.setAttribute("aria-labelledby", trigger.id);
    }
    trigger.addEventListener("click", onClick);

    return {
      setOpen,
      toggle,
      isOpen,
      destroy() {
        trigger.removeEventListener("click", onClick);
      },
    };
  },
);
