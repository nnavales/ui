import { emit, initOnce } from "../../internal/dom.js";
interface ProgressController {
 getValue(): number;
 setValue(next: number): void;
}

type ProgressWrapper = HTMLElement & ProgressController & {
 dataset: DOMStringMap & { progressReady?: string };
};

type ProgressAPI = {
 init(root?: ParentNode): void;
};


function init(root: ParentNode = document): void {
 initOnce<ProgressWrapper>(root, ".progress-wrapper", "progressReady", (wrapper) => {

 const bar = wrapper.querySelector<HTMLProgressElement>(".progress");
 if (!bar) return;

 const output = wrapper.querySelector<HTMLElement>(".progress-value");
 const max = Number(bar.max) || 100;
 let value = Number(bar.value) || 0;

 const render = (): void => {
 bar.value = value;
 if (output) output.textContent = `${Math.round((value / max) * 100)}%`;
 };

 wrapper.getValue = (): number => value;
 wrapper.setValue = (next: number): void => {
 value = Math.max(0, Math.min(max, Number(next) || 0));
 render();
 emit(wrapper, "progresschange", { value });
 };

 render();
 });
}

export const Progress = { init };
