import { emit } from "../../internal/dom.js";
import { createComponent, type ComponentApi, type ComponentController, type ValueController } from "../../internal/component.js";

export interface ToggleGroupChangeDetail {
  value: string;
  button: HTMLElement;
}

export type ToggleGroupController = ComponentController & ValueController<string | null>;

export type ToggleGroupApi = ComponentApi<HTMLElement, ToggleGroupController>;

export const ToggleGroup: ToggleGroupApi = createComponent<HTMLElement, ToggleGroupController>(
  ".toggle-group",
  (group) => {
    const toggles = Array.from(group.querySelectorAll<HTMLElement>(".toggle-group-item[aria-pressed]"));
    const valueOf = (button: HTMLElement): string =>
      button.getAttribute("data-value") || (button.textContent ?? "").trim();

    const activate = (button: HTMLElement, fireEvent = true): void => {
      for (const other of toggles) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      if (fireEvent) {
        emit(group, "togglegroupchange", {
          value: valueOf(button),
          button,
        } satisfies ToggleGroupChangeDetail);
      }
    };

    const onClick = (event: Event): void => {
      const button = event.currentTarget;
      if (!(button instanceof HTMLElement)) return;
      if (button.getAttribute("aria-pressed") === "true") return;
      activate(button);
    };

    for (const button of toggles) button.addEventListener("click", onClick);

    return {
      getValue(): string | null {
        const active = toggles.find((button) => button.getAttribute("aria-pressed") === "true");
        return active ? valueOf(active) : null;
      },
      setValue(value: string | null): void {
        if (value == null) {
          toggles.forEach((button) => button.setAttribute("aria-pressed", "false"));
          return;
        }
        const next = toggles.find((button) => valueOf(button) === value);
        if (next) activate(next);
      },
      destroy() {
        for (const button of toggles) button.removeEventListener("click", onClick);
      },
    };
  },
);
