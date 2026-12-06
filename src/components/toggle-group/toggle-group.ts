import { emit } from "../../internal/dom.js";
import { createComponent, type ComponentController } from "../../internal/component.js";

export interface ToggleGroupChangeDetail {
  value: string;
  button: HTMLElement;
}

export const ToggleGroup = createComponent<HTMLElement, ComponentController>(
  ".toggle-group",
  (group) => {
    const toggles = Array.from(group.querySelectorAll<HTMLElement>(".toggle-group-item[aria-pressed]"));
    const onClick = (event: Event): void => {
      const button = event.currentTarget;
      if (!(button instanceof HTMLElement)) return;
      if (button.getAttribute("aria-pressed") === "true") return;

      for (const other of toggles) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      emit(group, "togglegroupchange", {
        value: button.getAttribute("data-value") || (button.textContent ?? "").trim(),
        button,
      } satisfies ToggleGroupChangeDetail);
    };

    for (const button of toggles) button.addEventListener("click", onClick);

    return {
      destroy() {
        for (const button of toggles) button.removeEventListener("click", onClick);
      },
    };
  },
);
