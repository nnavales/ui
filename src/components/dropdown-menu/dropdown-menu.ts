import { createComponent, type ComponentController, type OpenableController } from "../../internal/component.js";
import { emit, isDisabled } from "../../internal/dom.js";

export type DropdownMenuController = ComponentController & OpenableController;

export type DropdownMenuActionDetail = {
 value: string;
 checked?: boolean;
};

const SELECTOR =
 ".dropdown-menu-item, .dropdown-menu-sub-trigger, .dropdown-menu-checkbox-item, .dropdown-menu-radio-item";

let uid = 0;

const targetNode = (event: Event): Node | null => (event.target instanceof Node ? event.target : null);

export const DropdownMenu = createComponent<HTMLElement, DropdownMenuController>(".dropdown-menu", (menu) => {
 const trigger = menu.querySelector<HTMLElement>(".dropdown-menu-trigger")
  || Array.from(menu.children).find((el): el is HTMLElement => el instanceof HTMLElement && !el.classList.contains("dropdown-menu-content")) as HTMLElement | undefined
  || null;
 const content = menu.querySelector<HTMLElement>(":scope > .dropdown-menu-content");
 if (!trigger || !content) return {
 open() {},
 close() {},
 toggle() {},
 isOpen: () => false,
 destroy() {},
 };

 const controller = new AbortController();
 const { signal } = controller;
 const timers: ReturnType<typeof setTimeout>[] = [];
 const frames: number[] = [];

 const align = menu.dataset.align || "start";
 const isOpen = (): boolean => menu.hasAttribute("data-open");

 const ensureIndicator = (item: HTMLElement): void => {
  if (item.querySelector(".dropdown-menu-indicator")) return;
  const indicator = document.createElement("span");
  indicator.className = "dropdown-menu-indicator";
  indicator.setAttribute("aria-hidden", "true");
  indicator.innerHTML = item.classList.contains("dropdown-menu-radio-item")
   ? '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor" /></svg>'
   : '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>';
  item.insertBefore(indicator, item.firstChild);
 };

 const requestFrame = (callback: () => void): void => {
 frames.push(requestAnimationFrame(callback));
 };

 const schedule = (callback: () => void, ms: number): ReturnType<typeof setTimeout> => {
 const id = setTimeout(callback, ms);
 timers.push(id);
 return id;
 };

 const place = (): void => {
 const t = trigger.getBoundingClientRect();
 const c = content.getBoundingClientRect();
 const gap = 4;

 let left: number;
 if (align === "end") left = t.right - c.width;
 else if (align === "center") left = t.left + (t.width - c.width) / 2;
 else left = t.left;

 let top = t.bottom + gap;
 if (top + c.height > window.innerHeight - gap && t.top - gap - c.height > gap) {
 top = t.top - gap - c.height;
 }

 left = Math.max(gap, Math.min(left, window.innerWidth - c.width - gap));
 top = Math.max(gap, Math.min(top, window.innerHeight - c.height - gap));

 content.style.top = `${top}px`;
 content.style.left = `${left}px`;
 };

 const uidPrefix = `dropdown-${++uid}`;
 content.setAttribute("role", "menu");

 content.querySelectorAll(SELECTOR).forEach((el, index) => {
 const item = el as HTMLElement;
 if (!item.id) item.id = `${uidPrefix}-item-${index}`;
 if (!item.hasAttribute("role")) {
  item.setAttribute("role",
   item.classList.contains("dropdown-menu-checkbox-item") ? "menuitemcheckbox" :
   item.classList.contains("dropdown-menu-radio-item") ? "menuitemradio" : "menuitem");
 }
 if (item.classList.contains("dropdown-menu-checkbox-item") || item.classList.contains("dropdown-menu-radio-item")) {
  ensureIndicator(item);
  if (!item.hasAttribute("aria-checked")) item.setAttribute("aria-checked", "false");
 }
 });

 const highlight = (item: Element | null | undefined): void => {
 content.querySelectorAll(SELECTOR).forEach((el) => {
 if (el === item) {
 el.setAttribute("data-highlighted", "");
 content.setAttribute("aria-activedescendant", el.id);
 } else el.removeAttribute("data-highlighted");
 });
 if (!item) content.removeAttribute("aria-activedescendant");
 };

 const open = (): void => {
 if (isOpen()) return;
 menu.setAttribute("data-open", "");
 trigger.setAttribute("aria-expanded", "true");
 content.tabIndex = -1;
 content.focus();
 requestFrame(place);
 };

 const close = (): void => {
 if (!isOpen()) return;
 const hadFocus = content.contains(document.activeElement);
 menu.removeAttribute("data-open");
 trigger.setAttribute("aria-expanded", "false");
 highlight(null);
 menu.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
 sub.removeAttribute("data-open");
 sub.querySelector(":scope > .dropdown-menu-sub-trigger")
 ?.setAttribute("aria-expanded", "false");
 });
 if (hadFocus) trigger.focus();
 };

 trigger.setAttribute("aria-haspopup", "menu");
 trigger.setAttribute("aria-expanded", "false");

 trigger.addEventListener("click", (event) => {
 event.stopPropagation();
 if (isOpen()) close();
 else open();
 }, { signal });

 document.addEventListener("pointerdown", (event) => {
 if (isOpen() && !menu.contains(targetNode(event))) close();
 }, { signal });

 document.addEventListener("keydown", (event) => {
 if (!isOpen()) return;
 if (event.key === "Escape") {
 close();
 trigger.focus();
 return;
 }
 if (event.key !== "ArrowDown" && event.key !== "ArrowUp" &&
 event.key !== "Enter" && event.key !== " ") return;

 const items = Array.from(content.querySelectorAll<HTMLElement>(SELECTOR))
 .filter((el) => !isDisabled(el) && el.getClientRects().length);

 if (event.key === "Enter" || event.key === " ") {
 const active = items.find((el) => el.hasAttribute("data-highlighted"));
 if (active) {
 event.preventDefault();
 active.click();
 }
 return;
 }

 event.preventDefault();
 if (!items.length) return;
 const current = items.findIndex((el) => el.hasAttribute("data-highlighted"));
 const step = event.key === "ArrowDown" ? 1 : -1;
 highlight(items[(current + step + items.length) % items.length]);
 }, { signal });

 window.addEventListener("resize", () => { if (isOpen()) place(); }, { passive: true, signal });
 window.addEventListener("scroll", (event) => {
  if (!isOpen()) return;
  const target = event.target;
  if (target instanceof Node && content.contains(target)) return;
  close();
 }, { passive: true, capture: true, signal });


 content.querySelectorAll<HTMLElement>(".dropdown-menu-item, .dropdown-menu-checkbox-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;

 if (item.classList.contains("dropdown-menu-checkbox-item")) {
 const checked = item.getAttribute("aria-checked") === "true";
 item.setAttribute("aria-checked", String(!checked));
 emit<DropdownMenuActionDetail>(menu, "dropdownmenuaction", {
 value: item.dataset.value || (item.textContent ?? "").trim(),
 checked: !checked,
 });
 } else {
 emit<DropdownMenuActionDetail>(menu, "dropdownmenuaction", { value: item.dataset.value || (item.textContent ?? "").trim() });
 }
 close();
 }, { signal });
 });

 content.querySelectorAll<HTMLElement>(".dropdown-menu-radio-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;
 const group = item.closest(".dropdown-menu-radio-group") || content;
 group.querySelectorAll<HTMLElement>(".dropdown-menu-radio-item").forEach((other) => {
 other.setAttribute("aria-checked", "false");
 });
 item.setAttribute("aria-checked", "true");
 emit<DropdownMenuActionDetail>(menu, "dropdownmenuaction", {
 value: item.dataset.value || (item.textContent ?? "").trim(),
 checked: true,
 });
 close();
 }, { signal });
 });

 content.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
 const subTrigger = sub.querySelector<HTMLElement>(":scope > .dropdown-menu-sub-trigger");
 const subContent = sub.querySelector<HTMLElement>(":scope > .dropdown-menu-sub-content");
 if (!subTrigger || !subContent) return;

 subTrigger.setAttribute("aria-haspopup", "menu");
 subTrigger.setAttribute("aria-expanded", "false");
 subContent.setAttribute("role", "menu");
 subContent.querySelectorAll(".dropdown-menu-item").forEach((el) => {
 el.setAttribute("role", "menuitem");
 });

 let closeTimer: ReturnType<typeof setTimeout> | undefined;
 const placeSub = (): void => {
 const rect = subTrigger.getBoundingClientRect();
 const subRect = subContent.getBoundingClientRect();
 const gap = 4;
 let left = rect.right + gap;
 let top = rect.top;

 if (left + subRect.width > window.innerWidth - gap) {
 left = Math.max(gap, rect.left - subRect.width - gap);
 }
 if (top + subRect.height > window.innerHeight - gap) {
 top = Math.max(gap, window.innerHeight - subRect.height - gap);
 }

 subContent.style.top = `${top}px`;
 subContent.style.left = `${left}px`;
 };

 subTrigger.addEventListener("click", (event) => {
 if (isDisabled(subTrigger)) return;
 event.stopPropagation();
 const isSubOpen = sub.hasAttribute("data-open");
 if (isSubOpen) {
 sub.removeAttribute("data-open");
 subTrigger.setAttribute("aria-expanded", "false");
 } else {
 sub.setAttribute("data-open", "");
 subTrigger.setAttribute("aria-expanded", "true");
 requestFrame(placeSub);
 }
 }, { signal });

 sub.addEventListener("pointerenter", () => {
 if (isDisabled(subTrigger)) return;
 clearTimeout(closeTimer);
 sub.setAttribute("data-open", "");
 subTrigger.setAttribute("aria-expanded", "true");
 requestFrame(placeSub);
 }, { signal });
 sub.addEventListener("pointerleave", () => {
 closeTimer = schedule(() => {
 sub.removeAttribute("data-open");
 subTrigger.setAttribute("aria-expanded", "false");
 }, 60);
 }, { signal });

 subContent.querySelectorAll<HTMLElement>(".dropdown-menu-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;
 emit<DropdownMenuActionDetail>(menu, "dropdownmenuaction", { value: item.dataset.value || (item.textContent ?? "").trim() });
 close();
 }, { signal });
 });
 });

 const destroy = (): void => {
 for (const id of timers) clearTimeout(id);
 timers.length = 0;
 for (const id of frames) cancelAnimationFrame(id);
 frames.length = 0;
 controller.abort();
 menu.removeAttribute("data-open");
 };

 return {
 open,
 close,
 toggle: () => { if (isOpen()) close(); else open(); },
 isOpen,
 destroy,
 };
});
