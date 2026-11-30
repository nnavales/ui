import { emit, initOnce } from "../../internal/dom.js";
type ButtonGroup = HTMLElement & {
 dataset: DOMStringMap & { buttonGroupReady?: string };
};

type ButtonToggle = HTMLElement & {
 dataset: DOMStringMap & { value?: string };
};


function init(root: ParentNode = document): void {
 initOnce<ButtonGroup>(root, ".btn-group", "buttonGroupReady", (group) => {

 const toggles = Array.from(group.querySelectorAll<ButtonToggle>(".btn[aria-pressed]"));
 if (!toggles.length) return;

 toggles.forEach((button) => {
 button.addEventListener("click", () => {
 if (button.getAttribute("aria-pressed") === "true") return;

 toggles.forEach((other) => {
 other.setAttribute("aria-pressed", String(other === button));
 });
 emit(group, "buttongroupchange", { value: button, text: button.dataset.value || (button.textContent ?? "").trim(), button });
 });
 });
 });
}

export const ButtonGroup = { init };
