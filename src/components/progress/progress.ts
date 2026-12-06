import { emit } from "../../internal/dom.js";
import { createComponent, type ComponentController } from "../../internal/component.js";

export interface ProgressChangeDetail {
  value: number;
}

export type ProgressController = ComponentController & {
  getValue(): number;
  setValue(next: number): void;
};

const initialized = new WeakSet<HTMLElement>();

export const Progress = createComponent<HTMLElement, ProgressController>(
  ".progress-wrapper, .progress",
  (el) => {
    let wrapper: HTMLElement;
    let bar: HTMLProgressElement | null;

    if (el instanceof HTMLProgressElement) {
      wrapper = (el.closest(".progress-wrapper") as HTMLElement | null) ?? (() => {
        const next = document.createElement("div");
        next.className = "progress-wrapper";
        el.parentNode?.insertBefore(next, el);
        next.append(el);
        return next;
      })();
      bar = el;
    } else {
      wrapper = el;
      bar = wrapper.querySelector<HTMLProgressElement>(".progress");
    }

    if (initialized.has(wrapper)) return { getValue: () => 0, setValue: () => {}, destroy: () => {} };
    if (!bar) throw new Error("Progress requires a .progress element");
    initialized.add(wrapper);

    const output = wrapper.querySelector<HTMLElement>(".progress-value");
    const max = Number(bar.max) || 100;
    let value = Number(bar.value) || 0;

    const render = (): void => {
      bar.value = value;
      if (output) output.textContent = `${Math.round((value / max) * 100)}%`;
    };

    render();

    return {
      getValue: () => value,
      setValue(next: number): void {
        value = Math.max(0, Math.min(max, Number(next) || 0));
        render();
        emit(wrapper, "progresschange", { value });
      },
      destroy() {
        initialized.delete(wrapper);
      },
    };
  },
);
