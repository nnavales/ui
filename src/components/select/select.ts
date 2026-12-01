import { createComponent } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";
import { Icons } from "../icon/icons.js";

type SelectController = {
 destroy(): void;
};

const openSelects = new Map<HTMLElement, () => void>();

let uid = 0;

const targetNode = (event: Event): Node | null => (event.target instanceof Node ? event.target : null);

export const Select = createComponent<HTMLElement, SelectController>(".select", (select) => {
 const trigger = select.querySelector<HTMLElement>(".select-trigger");
 const content = select.querySelector<HTMLElement>(".select-content");
 const value = select.querySelector<HTMLElement>(".select-value");
 if (!trigger || !content || !value) return { destroy() {} };

 const controller = new AbortController();
 const { signal } = controller;
 const frames: number[] = [];

 const items = Array.from(content.querySelectorAll<HTMLElement>(".select-item"));
 const groups = Array.from(content.querySelectorAll<HTMLElement>(".select-group"));
 if (!trigger.querySelector(".select-chevron")) {
 trigger.appendChild(Icons.create("chevronDown", "select-chevron"));
 }
 items.forEach((item) => {
 if (!item.querySelector(".select-check")) {
 item.appendChild(Icons.create("check", "select-check"));
 }
 });
 const searchInput = content.querySelector<HTMLInputElement>(".select-search .input");
 const scrollEl = (): HTMLElement => content.querySelector<HTMLElement>(".simplebar-content-wrapper") || content;
 let pointerHighlight = false;

 const requestFrame = (callback: () => void): void => {
 frames.push(requestAnimationFrame(callback));
 };

 const resetSearch = (): void => {
 if (!searchInput) return;
 searchInput.value = "";
 items.forEach((item) => { item.hidden = false; });
 groups.forEach((group) => { group.hidden = false; });
 const empty = content.querySelector<HTMLElement>(".select-empty");
 if (empty) empty.hidden = true;
 };

 const updateHint = (): void => {
 let hint = content.querySelector<HTMLElement>(".select-hint");
 const hintHeight = hint ? hint.offsetHeight : 0;
 const overflow = scrollEl().scrollHeight - hintHeight > scrollEl().clientHeight + 1;

 if (!overflow) {
 if (hint) hint.remove();
 return;
 }

 if (!hint) {
 hint = document.createElement("div");
 hint.className = "select-hint";
 hint.setAttribute("aria-hidden", "true");
 hint.appendChild(Icons.create("chevronDown"));
 content.appendChild(hint);
 }

 const atBottom = scrollEl().scrollTop + scrollEl().clientHeight >= scrollEl().scrollHeight - 1;
 setHintIcon(hint, atBottom ? "up" : "down");
 };

 const applySearch = (): void => {
 if (!searchInput) return;
 const query = searchInput.value.trim().toLowerCase();
 let visible = 0;

 items.forEach((item) => {
 item.hidden = !(item.textContent ?? "").trim().toLowerCase().includes(query);
 });

 groups.forEach((group) => {
 const label = group.querySelector<HTMLElement>(".select-label");
 if (label && (label.textContent ?? "").trim().toLowerCase().includes(query)) {
 group.querySelectorAll<HTMLElement>(".select-item").forEach((item) => {
 item.hidden = false;
 });
 }
 group.hidden = !Array.from(group.querySelectorAll<HTMLElement>(".select-item"))
 .some((item) => !item.hidden);
 });

 visible = items.filter((item) => !item.hidden).length;

 let empty = content.querySelector<HTMLElement>(".select-empty");
 if (!visible) {
 if (!empty) {
 empty = document.createElement("div");
 empty.className = "select-empty";
 content.appendChild(empty);
 }
 empty.textContent = "No results found.";
 empty.hidden = false;
 } else if (empty) {
 empty.hidden = true;
 }

 updateHint();
 };

 const syncTriggerIcon = (item: HTMLElement | undefined): void => {
 trigger.querySelectorAll(":scope > .select-value-icon").forEach((node) => node.remove());
 if (!item) return;
 if (Icons && typeof Icons.hydrate === "function") Icons.hydrate(item);
 const icon = [...item.querySelectorAll("svg")]
 .find((svg) => !svg.closest(".select-check"));
 if (!icon) return;
 const clone = icon.cloneNode(true);
 if (!(clone instanceof Element)) return;
 clone.setAttribute("aria-hidden", "true");
 clone.classList.add("select-value-icon");
 value.before(clone);
 };

 const isOpen = (): boolean => select.hasAttribute("data-open");
 const open = (): void => {
 openSelects.forEach((closeOther, el) => {
 if (el !== select && el.isConnected) closeOther();
 });
 select.setAttribute("data-open", "");
 trigger.setAttribute("aria-expanded", "true");
 highlightSelected();
 requestFrame(() => {
 if (!isOpen()) return;
 scrollEl().scrollTop = 0;
 highlightSelected();
 const selected = items.find((item) => item.getAttribute("aria-selected") === "true");
 if (selected) {
 scrollEl().scrollTop = Math.max(
 0,
 selected.offsetTop - (scrollEl().clientHeight - selected.offsetHeight) / 2
 );
 }
 updateHint();
 });
 };
 const close = (): void => {
 if (!isOpen()) return;
 select.removeAttribute("data-open");
 trigger.setAttribute("aria-expanded", "false");
 items.forEach((item) => item.removeAttribute("data-highlighted"));
 pointerHighlight = false;
 scrollEl().scrollTop = 0;
 resetSearch();
 };
 const highlight = (index: number): void => {
 items.forEach((item, i) => {
 if (i === index) {
 item.setAttribute("data-highlighted", "");
 trigger.setAttribute("aria-activedescendant", item.id);
 } else item.removeAttribute("data-highlighted");
 });
 if (index < 0) trigger.removeAttribute("aria-activedescendant");
 };

 const highlightSelected = (): void => {
 const index = items.findIndex((item) => item.getAttribute("aria-selected") === "true");
 highlight(index >= 0 ? index : 0);
 };

 const setHintIcon = (hint: HTMLElement, direction: string): void => {
 hint.setAttribute("data-placement", direction);
 const name = direction === "up" ? "chevronUp" : "chevronDown";
 const existing = hint.querySelector<HTMLElement>("[data-icon], .select-hint-icon");
 const next = Icons.create(name);
 next.removeAttribute("data-icon");
 next.classList.add("select-hint-icon");
 if (existing) existing.replaceWith(next);
 else hint.appendChild(next);
 };

 trigger.setAttribute("role", "combobox");
 trigger.setAttribute("aria-haspopup", "listbox");
 trigger.setAttribute("aria-expanded", "false");
 const id = ++uid;
 if (!content.id) content.id = `select-list-${id}`;
 trigger.setAttribute("aria-controls", content.id);
 content.setAttribute("role", "listbox");
content.setAttribute("aria-multiselectable", "true");
 const uidPrefix = `select-${id}`;
 items.forEach((item, index) => {
 item.setAttribute("role", "option");
 if (!item.id) item.id = `${uidPrefix}-option-${index}`;
 if (!item.hasAttribute("aria-selected")) item.setAttribute("aria-selected", "false");
 });

 syncTriggerIcon(items.find((item) => item.getAttribute("aria-selected") === "true"));

 const initialHint = content.querySelector<HTMLElement>(".select-hint");
 if (initialHint) setHintIcon(initialHint, "down");

 scrollEl().addEventListener("scroll", updateHint, { passive: true, signal });
 if (searchInput) searchInput.addEventListener("input", applySearch, { signal });

 trigger.addEventListener("click", () => {
 if (isOpen()) close();
 else open();
 }, { signal });

 trigger.addEventListener("keydown", (event: KeyboardEvent) => {
 if (event.key === "ArrowDown") {
 event.preventDefault();
 open();
 }
 }, { signal });

 items.forEach((item, index) => {
 item.addEventListener("click", () => {
 items.forEach((i) => i.setAttribute("aria-selected", "false"));
 item.setAttribute("aria-selected", "true");
 value.textContent = (item.textContent ?? "").trim();
 value.classList.remove("select-placeholder");
 syncTriggerIcon(item);
 emit(select, "selectchange", { value: item.dataset.value ?? (item.textContent ?? "").trim() });
 close();
 trigger.focus();
 }, { signal });

 item.addEventListener("mouseenter", () => {
 pointerHighlight = true;
 highlight(index);
 }, { signal });
 });

 content.addEventListener("mouseleave", () => {
 if (!pointerHighlight) return;
 pointerHighlight = false;
 highlight(-1);
 }, { signal });

 select.addEventListener("keydown", (event: KeyboardEvent) => {
 pointerHighlight = false;
 if (event.key === "Enter" || event.key === " ") {
 if (!isOpen()) {
 if (event.target === trigger) {
 event.preventDefault();
 open();
 }
 return;
 }
 const active = items.find((item) => item.hasAttribute("data-highlighted"));
 event.preventDefault();
 if (active) active.click();
 else close();
 return;
 }

 if (event.key === "ArrowDown" || event.key === "ArrowUp") {
 event.preventDefault();
 const visible = items.filter((item) => !item.hidden);
 if (!visible.length) return;
 const current = visible.findIndex((item) => item.hasAttribute("data-highlighted"));
 const step = event.key === "ArrowDown" ? 1 : -1;
 const next = (current + step + visible.length) % visible.length;
 highlight(items.indexOf(visible[next]));
 }

 if (event.key === "Escape" && isOpen()) {
 close();
 trigger.focus();
 }
 }, { signal });

 document.addEventListener("pointerdown", (event) => {
 if (!select.contains(targetNode(event))) close();
 }, { signal });

 openSelects.set(select, close);

 const destroy = (): void => {
 for (const id of frames) cancelAnimationFrame(id);
 frames.length = 0;
 controller.abort();
 openSelects.delete(select);
 };

 return { destroy };
});
