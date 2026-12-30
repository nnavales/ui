import { createComponent, type ComponentController, type OpenableController } from "../../internal/component.js";
import { emit, isDisabled } from "../../internal/dom.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Modal, type ModalChangeDetail } from "../modal/modal.js";

export type CommandController = ComponentController & OpenableController;

export type CommandActionDetail = {
  value: string;
};

type CommandItem = HTMLElement & { dataset: DOMStringMap & { value?: string } };

let uid = 0;

function mount(command: HTMLElement): CommandController {
 const noop: CommandController = {
 open(): void {},
 close(): void {},
 toggle(): void {},
 isOpen: (): boolean => false,
 destroy(): void {},
 };

 let input = command.querySelector<HTMLInputElement>(".command-input");
 if (!input) return noop;

 let search = command.querySelector<HTMLElement>(".command-search");
 if (!search) {
  search = document.createElement("div");
  search.className = "command-search";
  input.parentNode?.insertBefore(search, input);
  search.append(input);
 }
 if (!input.classList.contains("input")) input.classList.add("input");
 if (!search.querySelector(".command-search-icon")) {
  const icon = document.createElement("span");
  icon.className = "command-search-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>';
  search.insertBefore(icon, search.firstChild);
 }

 let list = command.querySelector<HTMLElement>(".command-list");
 if (!list) {
  list = document.createElement("div");
  list.className = "command-list";
  const nodes = Array.from(command.children).filter((el) =>
    el instanceof HTMLElement &&
    (el.classList.contains("command-item") || el.classList.contains("command-group") || el.classList.contains("command-empty"))
  );
  const anchor = command.querySelector(".command-footer") ?? null;
  command.insertBefore(list, anchor);
  nodes.forEach((n) => list!.append(n));
 }

 const items = Array.from(command.querySelectorAll<CommandItem>(".command-item"));
 const groups = Array.from(command.querySelectorAll<HTMLElement>(".command-group"));
 let empty = command.querySelector<HTMLElement>(".command-empty");
 if (!empty && list) {
  empty = document.createElement("div");
  empty.className = "command-empty";
  empty.hidden = true;
  const moreText = (command as HTMLElement).dataset.emptyText;
  empty.textContent = moreText && moreText.trim() ? moreText : t("select.noResults", resolveLocale(command).language);
  list.append(empty);
 }
 const listeners: Array<() => void> = [];

 const uidPrefix = `command-${++uid}`;
 items.forEach((item, index) => {
 if (!item.id) item.id = `${uidPrefix}-option-${index}`;
 item.setAttribute("role", "option");
 });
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
 emit(command, "commandaction", { value: item.dataset.value || (item.textContent ?? "").trim() } satisfies CommandActionDetail);
 const modal = command.closest<HTMLElement>(".modal, .dialog");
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

 const modalHost = command.closest<HTMLElement>(".modal");
 const isOpen = (): boolean => Boolean(modalHost && Modal.of(modalHost));
 const open = (): void => { if (modalHost) Modal.open(modalHost); };
 const close = (): void => { if (modalHost) Modal.close(modalHost); };

 return {
 open,
 close,
 toggle: (): void => { if (isOpen()) close(); else open(); },
 isOpen,
 destroy(): void {
 for (const remove of listeners) remove();
 listeners.length = 0;
 },
 };
}

export const Command = createComponent<HTMLElement, CommandController>(".command", mount);
