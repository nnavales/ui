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

    let indicator = group.querySelector<HTMLElement>(".toggle-group-indicator");
    if (!indicator) {
      indicator = document.createElement("span");
      indicator.className = "toggle-group-indicator";
      indicator.setAttribute("aria-hidden", "true");
      group.prepend(indicator);
    }

    const syncIndicator = (animate: boolean): void => {
      if (!indicator) return;
      const active = toggles.find((button) => button.getAttribute("aria-pressed") === "true");
      if (!active) {
        indicator.style.opacity = "0";
        return;
      }
      const groupRect = group.getBoundingClientRect();
      const rect = active.getBoundingClientRect();
      const x = rect.left - groupRect.left;
      const y = rect.top - groupRect.top;
      if (!animate) indicator.style.transition = "none";
      indicator.style.opacity = "1";
      indicator.style.width = `${rect.width}px`;
      indicator.style.height = `${rect.height}px`;
      indicator.style.transform = `translate(${x}px, ${y}px)`;
      if (!animate) {
        // force reflow then restore transition
        indicator.getBoundingClientRect();
        indicator.style.transition = "";
      }
    };

    const activate = (button: HTMLElement, fireEvent = true): void => {
      for (const other of toggles) {
        other.setAttribute("aria-pressed", String(other === button));
      }
      syncIndicator(true);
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

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => syncIndicator(false)) : null;
    ro?.observe(group);
    // initial position without animation
    syncIndicator(false);
    requestAnimationFrame(() => syncIndicator(false));

    return {
      getValue(): string | null {
        const active = toggles.find((button) => button.getAttribute("aria-pressed") === "true");
        return active ? valueOf(active) : null;
      },
      setValue(value: string | null): void {
        if (value == null) {
          toggles.forEach((button) => button.setAttribute("aria-pressed", "false"));
          syncIndicator(false);
          return;
        }
        const next = toggles.find((button) => valueOf(button) === value);
        if (next) activate(next);
      },
      destroy() {
        for (const button of toggles) button.removeEventListener("click", onClick);
        ro?.disconnect();
      },
    };
  },
);
