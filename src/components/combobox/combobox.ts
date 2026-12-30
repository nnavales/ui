import { createComponent } from "../../internal/component.js";
import { emit, isDisabled } from "../../internal/dom.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";

export type ComboboxController = {
 destroy(): void;
 open(): void;
 close(): void;
 toggle(): void;
 isOpen(): boolean;
 getValue(): string | null;
 getValues(): string[];
 setValue(value: string | string[] | null): void;
};

export type ComboboxChangeDetail = {
 value: string | null;
 values: string[];
};

type SelectedEntry = {
 value: string;
 item: HTMLElement;
};

let uid = 0;

const targetNode = (event: Event): Node | null => (event.target instanceof Node ? event.target : null);

export const Combobox = createComponent<HTMLElement, ComboboxController>(".combobox", (combobox) => {
 const input = combobox.querySelector<HTMLInputElement>(".combobox-input, .combobox-chips-input") ?? combobox.querySelector<HTMLInputElement>(":scope > input, :scope > .combobox-chips > input, input");
 let content = combobox.querySelector<HTMLElement>(".combobox-content");
 if (!input) return {
 destroy() {},
 open() {},
 close() {},
 toggle() {},
 isOpen: () => false,
 getValue: () => null,
 getValues: () => [],
 setValue() {},
 };
 if (!content) {
  content = document.createElement("div");
  content.className = "combobox-content";
  Array.from(combobox.children).forEach((child) => {
   if (child instanceof HTMLElement && (child.classList.contains("combobox-item") || child.classList.contains("combobox-group") || child.classList.contains("combobox-empty"))) {
    content!.appendChild(child);
   }
  });
  combobox.appendChild(content);
 }

 const controller = new AbortController();
 const { signal } = controller;

 const multiple = combobox.hasAttribute("data-multiple") || combobox.hasAttribute("aria-multiselectable");
 if (!multiple && !input.classList.contains("combobox-chips-input")) input.classList.add("combobox-input");
 const items = Array.from(combobox.querySelectorAll<HTMLElement>(".combobox-item"));
 const groups = Array.from(combobox.querySelectorAll<HTMLElement>(".combobox-group"));
 items.forEach((item) => {
 if (!item.querySelector(".combobox-check")) {
 item.appendChild(Icons.create("check", "combobox-check"));
 }
 });
 const lang = resolveLocale(combobox).language;
 let empty = combobox.querySelector<HTMLElement>(".combobox-empty");
 if (!empty) {
  empty = document.createElement("div");
  empty.className = "combobox-empty";
  empty.hidden = true;
  const emptyText = combobox.dataset.emptyText?.trim();
  empty.textContent = emptyText || t("select.noResults", lang);
  content.appendChild(empty);
 }
 let chips = combobox.querySelector<HTMLElement>(".combobox-chips");
 let clearButton = combobox.querySelector<HTMLButtonElement>(".combobox-clear");
 if (multiple && !chips) {
  chips = document.createElement("div");
  chips.className = "combobox-chips";
  input.classList.remove("input", "combobox-input");
  input.classList.add("combobox-chips-input");
  input.parentNode?.insertBefore(chips, input);
  chips.append(input);
 }
 if (!clearButton) {
  clearButton = document.createElement("button");
  clearButton.type = "button";
  clearButton.className = "btn btn-icon combobox-clear";
  clearButton.setAttribute("aria-label", t("combobox.clear", lang));
  clearButton.hidden = true;
  (chips ?? input).insertAdjacentElement("afterend", clearButton);
 }
 const scrollEl = (): Element => content;
 if (clearButton) {
  if (!clearButton.classList.contains("btn-icon")) clearButton.classList.add("btn", "btn-icon");
  if (!clearButton.firstElementChild) clearButton.innerHTML = Icons.x;
 }
 const placeholder = input.placeholder;
 const selected: SelectedEntry[] = items
 .filter((item) => item.getAttribute("aria-selected") === "true")
 .map((item) => ({ value: item.dataset.value || (item.textContent ?? "").trim(), item }));

 let slot: HTMLElement | null = combobox.querySelector<HTMLElement>(".combobox-selected-icon");
 if (!slot) {
 slot = document.createElement("span");
 slot.className = "combobox-selected-icon";
 slot.setAttribute("aria-hidden", "true");
 input.parentNode?.insertBefore(slot, input);
 }
 const iconSlot: HTMLElement = slot;

 const syncSelectedIcon = (item: HTMLElement | null): void => {
 iconSlot.replaceChildren();
 if (!item) return;
 if (Icons && typeof Icons.hydrate === "function") Icons.hydrate(item);
 const icon = [...item.querySelectorAll("svg")]
 .find((svg) => !svg.closest(".combobox-check"));
 if (!icon) return;
 const clone = icon.cloneNode(true);
 clone instanceof Element && clone.setAttribute("aria-hidden", "true");
 iconSlot.appendChild(clone);
 };

 const isOpen = (): boolean => combobox.hasAttribute("data-open");
 const syncClear = (): void => {
 if (clearButton) clearButton.hidden = !input.value && !selected.length;
 };

 const highlight = (item: HTMLElement | null): void => {
 items.forEach((i) => {
 if (i === item) {
 i.setAttribute("data-highlighted", "");
 input.setAttribute("aria-activedescendant", i.id);
 } else i.removeAttribute("data-highlighted");
 });
 if (!item) input.removeAttribute("aria-activedescendant");
 };

 const visibleItems = (): HTMLElement[] => items.filter((item) => !item.hidden);

 const filter = (): void => {
 const query = input.value.trim().toLowerCase();
 items.forEach((item) => {
 item.hidden = !(item.textContent ?? "").trim().toLowerCase().includes(query);
 });
 groups.forEach((group) => {
 group.hidden = !Array.from(group.querySelectorAll<HTMLElement>(".combobox-item"))
 .some((item) => !item.hidden);
 });
 if (empty) empty.hidden = visibleItems().length > 0;
 highlight(null);
 updateHint();
 };

 const setHintIcon = (hint: HTMLElement, direction: string): void => {
 hint.setAttribute("data-placement", direction);
 const name = direction === "up" ? "chevronUp" : "chevronDown";
 const existing = hint.querySelector<HTMLElement>("[data-icon], .combobox-hint-icon");
 const next = Icons.create(name);
 next.removeAttribute("data-icon");
 next.classList.add("combobox-hint-icon");
 if (existing) existing.replaceWith(next);
 else hint.appendChild(next);
 };

 const updateHint = (): void => {
 let hint = content.querySelector<HTMLElement>(".combobox-hint");
 const hintHeight = hint ? hint.offsetHeight : 0;
 const overflow = scrollEl().scrollHeight - hintHeight > scrollEl().clientHeight + 1;
 if (!overflow) {
 if (hint) hint.remove();
 return;
 }
 if (!hint) {
 hint = document.createElement("div");
 hint.className = "combobox-hint";
 hint.setAttribute("aria-hidden", "true");
 hint.appendChild(Icons.create("chevronDown"));
 content.appendChild(hint);
 }
 const atBottom = scrollEl().scrollTop + scrollEl().clientHeight >= scrollEl().scrollHeight - 1;
 setHintIcon(hint, atBottom ? "up" : "down");
 };

 const renderChips = (): void => {
 input.placeholder = selected.length ? "" : placeholder;
 if (!chips) return;
 chips.querySelectorAll(".combobox-chip").forEach((chip) => chip.remove());
 selected.forEach((entry, index) => {
 const value = entry.value;
 const chip = document.createElement("span");
 chip.className = "combobox-chip";
 const icon = entry.item && [...entry.item.querySelectorAll("svg")]
 .find((svg) => !svg.closest(".combobox-check"));
 if (icon) {
 const clone = icon.cloneNode(true);
 if (clone instanceof Element) {
 clone.setAttribute("aria-hidden", "true");
 chip.appendChild(clone);
 }
 }
 const label = document.createElement("span");
 label.className = "combobox-chip-label";
 label.textContent = value;
 chip.appendChild(label);

 const remove = document.createElement("button");
 remove.type = "button";
 remove.className = "combobox-chip-remove";
 remove.setAttribute("aria-label", t("combobox.remove", lang).replace("{value}", value));
 remove.innerHTML = Icons.x;
 remove.addEventListener("click", () => {
 selected.splice(index, 1);
 if (entry.item && !selected.some((other) => other.item === entry.item)) {
 entry.item.setAttribute("aria-selected", "false");
 }
 renderChips();
 }, { signal });
 chip.appendChild(remove);
 chips.insertBefore(chip, input);
 });
 };

 const select = (item: HTMLElement): void => {
 const value = item.dataset.value || (item.textContent ?? "").trim();

 if (multiple) {
 const index = selected.findIndex((entry) => entry.item === item);
 if (index >= 0) {
 selected.splice(index, 1);
 item.setAttribute("aria-selected", "false");
 } else {
 selected.push({ value, item });
 item.setAttribute("aria-selected", "true");
 }
 input.value = "";
 renderChips();
 filter();
 } else {
 items.forEach((i) => i.setAttribute("aria-selected", "false"));
 item.setAttribute("aria-selected", "true");
 input.value = (item.textContent ?? "").trim();
 input.placeholder = "";
 syncSelectedIcon(item);
 selected.length = 0;
 selected.push({ value, item });
 syncClear();
 close();
 }

 emit(combobox, "comboboxchange", { value, values: selected.map((entry) => entry.value) } satisfies ComboboxChangeDetail);
 };

 const showAll = (): void => {
 items.forEach((item) => { item.hidden = false; });
 groups.forEach((group) => { group.hidden = false; });
 if (empty) empty.hidden = true;
 highlight(null);
 updateHint();
 };

 const open = (): void => {
 if (isOpen() || isDisabled(combobox) || isDisabled(input)) return;
 combobox.setAttribute("data-open", "");
 input.setAttribute("aria-expanded", "true");
 };

 const close = (): void => {
 if (!isOpen()) return;
 combobox.removeAttribute("data-open");
 input.setAttribute("aria-expanded", "false");
 highlight(null);
 };

 const toggle = (): void => {
 if (isOpen()) close();
 else open();
 };

 const getValues = (): string[] => selected.map((entry) => entry.value);
 const getValue = (): string | null => selected[0]?.value ?? null;

 const setValue = (value: string | string[] | null): void => {
 const values = value == null ? [] : Array.isArray(value) ? value : [value];
 selected.length = 0;
 items.forEach((item) => item.setAttribute("aria-selected", "false"));
 const matched = items.filter((item) => {
 const entry = item.dataset.value || (item.textContent ?? "").trim();
 return values.includes(entry);
 });
 matched.forEach((item) => {
 selected.push({ value: item.dataset.value || (item.textContent ?? "").trim(), item });
 item.setAttribute("aria-selected", "true");
 });
 const first = multiple ? null : matched[0] ?? null;
 input.value = first ? (first.textContent ?? "").trim() : "";
 input.placeholder = first ? "" : placeholder;
 syncSelectedIcon(first);
 renderChips();
 filter();
 syncClear();
 emit(combobox, "comboboxchange", {
 value: first ? (first.dataset.value || (first.textContent ?? "").trim()) : null,
 values: getValues(),
 } satisfies ComboboxChangeDetail);
 };

 input.setAttribute("role", "combobox");
 input.setAttribute("aria-autocomplete", "list");
 input.setAttribute("aria-expanded", "false");
 content.setAttribute("role", "listbox");
content.toggleAttribute("aria-multiselectable", multiple);
 input.setAttribute("aria-controls", content.id || (content.id = `combobox-list-${uid}`));
 const uidPrefix = `combobox-${++uid}`;
 items.forEach((item, index) => {
 if (!item.id) item.id = `${uidPrefix}-option-${index}`;
 item.setAttribute("role", "option");
 if (!item.hasAttribute("aria-selected")) item.setAttribute("aria-selected", "false");
 });

 const initialHint = content.querySelector<HTMLElement>(".combobox-hint");
 if (initialHint) setHintIcon(initialHint, "down");

 scrollEl().addEventListener("scroll", updateHint, { passive: true, signal });
 input.addEventListener("focus", () => { open(); showAll(); }, { signal });
 input.addEventListener("click", () => { open(); showAll(); }, { signal });
 input.addEventListener("input", () => { open(); filter(); syncClear(); }, { signal });

 if (clearButton) {
 clearButton.addEventListener("pointerdown", (event: PointerEvent) => event.preventDefault(), { signal });
 clearButton.addEventListener("click", () => {
 input.value = "";
 syncSelectedIcon(null);
 selected.length = 0;
 items.forEach((item) => item.setAttribute("aria-selected", "false"));
 renderChips();
 filter();
 syncClear();
 close();
 input.focus();
 emit(combobox, "comboboxchange", { value: null, values: [] });
 }, { signal });
 }

 input.addEventListener("keydown", (event: KeyboardEvent) => {
 if (event.key === "Escape") {
 close();
 return;
 }
 if (event.key === "ArrowDown" || event.key === "ArrowUp") {
 event.preventDefault();
 const wasOpen = isOpen();
 open();
 if (!wasOpen) showAll();
 const list = visibleItems();
 if (!list.length) return;
 const current = list.findIndex((item) => item.hasAttribute("data-highlighted"));
 const step = event.key === "ArrowDown" ? 1 : -1;
 highlight(list[(current + step + list.length) % list.length]);
 return;
 }
 if (event.key === "Enter") {
 const active = combobox.querySelector<HTMLElement>(".combobox-item[data-highlighted]");
 if (active) {
 event.preventDefault();
 select(active);
 }
 }
 }, { signal });

 items.forEach((item) => {
 item.addEventListener("pointerdown", (event: PointerEvent) => {
 event.preventDefault();
 select(item);
 }, { signal });
 });

 document.addEventListener("pointerdown", (event) => {
 if (isOpen() && !combobox.contains(targetNode(event))) close();
 }, { signal });

 if (!multiple && selected.length) syncSelectedIcon(selected[0].item);
 renderChips();
 syncClear();

 const destroy = (): void => {
 controller.abort();
 };

 return { destroy, open, close, toggle, isOpen, getValue, getValues, setValue };
});
