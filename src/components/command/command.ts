import { createComponent, type ComponentController } from "../../internal/component.js";
import { emit, isDisabled } from "../../internal/dom.js";
import { Modal, type ModalChangeDetail } from "../modal/modal.js";

export type CommandController = ComponentController;

type CommandItem = HTMLElement & { dataset: DOMStringMap & { value?: string } };

let uid = 0;

function mount(command: HTMLElement): CommandController {
 const noop: CommandController = { destroy(): void {} };

 const input = command.querySelector<HTMLInputElement>(".command-input");
 if (!input) return noop;

 const items = Array.from(command.querySelectorAll<CommandItem>(".command-item"));
 const groups = Array.from(command.querySelectorAll<HTMLElement>(".command-group"));
 const empty = command.querySelector<HTMLElement>(".command-empty");
 const listeners: Array<() => void> = [];

 const uidPrefix = `command-${++uid}`;
 items.forEach((item, index) => {
 if (!item.id) item.id = `${uidPrefix}-option-${index}`;
 item.setAttribute("role", "option");
 });
 const list = command.querySelector<HTMLElement>(".command-list");
 if (list) {
 list.setAttribute("role", "listbox");
 input.setAttribute("aria-controls", list.id || (list.id = `command-list-${uid}`));
 }
 input.setAttribute("role", "combobox");
 input.setAttribute("aria-expanded", "true");
 input.setAttribute("aria-autocomplete", "list");

 const visibleItems = (): CommandItem[] => items.filter((item) =>
 !item.hidden && !isDisabled(item));

 const highlight = (item: CommandItem | null): void => {
 items.forEach((other) => {
 if (other === item) {
 other.setAttribute("data-highlighted", "");
 input.setAttribute("aria-activedescendant", other.id);
 } else other.removeAttribute("data-highlighted");
 });
 if (!item) input.removeAttribute("aria-activedescendant");
 };

 const filter = (): void => {
 const query = input.value.trim().toLowerCase();

 items.forEach((item) => {
 item.hidden = !(item.textContent ?? "").trim().toLowerCase().includes(query);
 });
 groups.forEach((group) => {
 group.hidden = !Array.from(group.querySelectorAll<HTMLElement>(".command-item"))
 .some((item) => !item.hidden);
 });
 if (empty) empty.hidden = visibleItems().length > 0;
 highlight(null);
 };

 const choose = (item: CommandItem | null): void => {
 if (!item || isDisabled(item)) return;
 emit(command, "commandaction", { value: item.dataset.value || (item.textContent ?? "").trim() });
 const modal = command.closest<HTMLElement>(".modal");
 if (modal) Modal.close(modal);
 };

 const onInput = (): void => filter();
 input.addEventListener("input", onInput);
 listeners.push(() => input.removeEventListener("input", onInput));

 const onKeyDown = (event: KeyboardEvent): void => {
 const list = visibleItems();

 if (event.key === "ArrowDown" || event.key === "ArrowUp") {
 event.preventDefault();
 if (!list.length) return;
 const found = list.findIndex((item) => item.hasAttribute("data-highlighted"));
 const step = event.key === "ArrowDown" ? 1 : -1;
 const current = found < 0 ? (step === 1 ? -1 : 0) : found;
 highlight(list[(current + step + list.length) % list.length]);
 return;
 }

 if (event.key === "Enter") {
 const active = command.querySelector<CommandItem>(".command-item[data-highlighted]");
 if (active) {
 event.preventDefault();
 choose(active);
 }
 }
 };
 input.addEventListener("keydown", onKeyDown);
 listeners.push(() => input.removeEventListener("keydown", onKeyDown));

 items.forEach((item) => {
 const onPointerDown = (event: PointerEvent): void => {
 event.preventDefault();
 choose(item);
 };
 item.addEventListener("pointerdown", onPointerDown);
 listeners.push(() => item.removeEventListener("pointerdown", onPointerDown));
 });

 const modal = command.closest(".modal");
 if (modal) {
 const onModalChange = (event: Event): void => {
 if ((event as CustomEvent<ModalChangeDetail>).detail?.open) return;
 input.value = "";
 filter();
 };
 modal.addEventListener("modalchange", onModalChange);
 listeners.push(() => modal.removeEventListener("modalchange", onModalChange));
 }

 filter();

 return {
 destroy(): void {
 for (const remove of listeners) remove();
 listeners.length = 0;
 },
 };
}

export const Command = createComponent<HTMLElement, CommandController>(".command", mount);
