import { emit } from "../../internal/dom.js";
import { createComponent, type ComponentController } from "../../internal/component.js";

export type ProgressController = ComponentController & {
  getValue(): number;
  setValue(next: number): void;
};

export const Progress = createComponent<HTMLElement, ProgressController>(
  ".progress-wrapper",
  (wrapper) => {
    const bar = wrapper.querySelector<HTMLProgressElement>(".progress");
    if (!bar) throw new Error("Progress requires a .progress element");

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
      destroy() {},
    };
  },
);
