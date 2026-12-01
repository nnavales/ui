import { emit } from "../../internal/dom.js";
import { createComponent, type ComponentController } from "../../internal/component.js";

export const ButtonGroup = createComponent<HTMLElement, ComponentController>(
  ".btn-group",
  (group) => {
    const toggles = Array.from(group.querySelectorAll<HTMLElement>(".btn[aria-pressed]"));
    const onClick = (event: Event): void => {
      const button = event.currentTarget;
      if (!(button instanceof HTMLElement)) return;
      if (button.getAttribute("aria-pressed") === "true") return;

      for (const other of toggles) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      emit(group, "buttongroupchange", {
        value: button,
        text: button.getAttribute("data-value") || (button.textContent ?? "").trim(),
        button,
      });
    };

    for (const button of toggles) button.addEventListener("click", onClick);

    return {
      destroy() {
        for (const button of toggles) button.removeEventListener("click", onClick);
      },
    };
  },
);
