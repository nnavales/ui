import { createComponent } from "../../internal/component.js";
import { emit, isDisabled } from "../../internal/dom.js";

type ContextMenuController = {
 destroy(): void;
};

const SELECTOR =
 ".context-menu-item, .context-menu-sub-trigger, .context-menu-checkbox-item, .context-menu-radio-item";

let uid = 0;

const targetNode = (event: Event): Node | null => (event.target instanceof Node ? event.target : null);

export const ContextMenu = createComponent<HTMLElement, ContextMenuController>(".context-menu", (menu) => {
 const trigger = menu.querySelector<HTMLElement>(".context-menu-trigger");
 const content = menu.querySelector<HTMLElement>(":scope > .context-menu-content");
 if (!trigger || !content) return { destroy() {} };

 const controller = new AbortController();
 const { signal } = controller;
 const timers: ReturnType<typeof setTimeout>[] = [];
 const frames: number[] = [];
 const isOpen = (): boolean => menu.hasAttribute("data-open");

 const requestFrame = (callback: () => void): void => {
 frames.push(requestAnimationFrame(callback));
 };

 const schedule = (callback: () => void, ms: number): ReturnType<typeof setTimeout> => {
 const id = setTimeout(callback, ms);
 timers.push(id);
 return id;
 };

 const place = (x: number, y: number): void => {
 const rect = content.getBoundingClientRect();
 const gap = 4;
 let left = x;
 let top = y;

 if (left + rect.width > window.innerWidth - gap) {
 left = Math.max(gap, x - rect.width);
 }
 if (top + rect.height > window.innerHeight - gap) {
 top = Math.max(gap, y - rect.height);
 }

 content.style.top = `${top}px`;
 content.style.left = `${left}px`;
 };

 const uidPrefix = `context-${++uid}`;
 if (trigger.tagName !== "BUTTON") {
 trigger.setAttribute("role", "button");
 if (!trigger.hasAttribute("tabindex")) trigger.tabIndex = 0;
 }
 trigger.setAttribute("aria-haspopup", "menu");
 trigger.setAttribute("aria-expanded", "false");
 content.setAttribute("role", "menu");
 content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el, index) => {
 if (!el.id) el.id = `${uidPrefix}-item-${index}`;
 if (!el.hasAttribute("role")) {
 el.setAttribute("role",
 el.classList.contains("context-menu-checkbox-item") ? "menuitemcheckbox" :
 el.classList.contains("context-menu-radio-item") ? "menuitemradio" : "menuitem");
 }
 });

 const highlight = (item: HTMLElement | null): void => {
 content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
 if (el === item) {
 el.setAttribute("data-highlighted", "");
 content.setAttribute("aria-activedescendant", el.id);
 } else el.removeAttribute("data-highlighted");
 });
 if (!item) content.removeAttribute("aria-activedescendant");
 };

 let lastX = 0;
 let lastY = 0;
 const open = (x: number, y: number): void => {
 lastX = x;
 lastY = y;
 menu.setAttribute("data-open", "");
 trigger.setAttribute("aria-expanded", "true");
 content.tabIndex = -1;
 content.focus();
 requestFrame(() => place(lastX, lastY));
 };

 const close = (): void => {
 const hadFocus = content.contains(document.activeElement);
 menu.removeAttribute("data-open");
 trigger.setAttribute("aria-expanded", "false");
 highlight(null);
 menu.querySelectorAll<HTMLElement>(".context-menu-sub").forEach((sub) => {
 sub.removeAttribute("data-open");
 sub.querySelector(":scope > .context-menu-sub-trigger")
 ?.setAttribute("aria-expanded", "false");
 });
 if (hadFocus) trigger.focus();
 };

 trigger.addEventListener("contextmenu", (event) => {
 event.preventDefault();
 open(event.clientX, event.clientY);
 }, { signal });

 trigger.addEventListener("keydown", (event) => {
 if (event.key !== "Enter" && event.key !== " ") return;
 event.preventDefault();
 event.stopPropagation();
 const rect = trigger.getBoundingClientRect();
 open(rect.left, rect.bottom);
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

 window.addEventListener("resize", () => { if (isOpen()) place(lastX, lastY); }, { passive: true, signal });
 window.addEventListener("scroll", () => { if (isOpen()) place(lastX, lastY); }, { passive: true, capture: true, signal });

 content.querySelectorAll<HTMLElement>(".context-menu-item, .context-menu-checkbox-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;

 if (item.classList.contains("context-menu-checkbox-item")) {
 const checked = item.getAttribute("aria-checked") === "true";
 item.setAttribute("aria-checked", String(!checked));
 emit<{ value: string; checked?: boolean }>(menu, "contextmenuaction", {
 value: item.dataset.value || (item.textContent ?? "").trim(),
 checked: !checked,
 });
 } else {
 emit<{ value: string; checked?: boolean }>(menu, "contextmenuaction", { value: item.dataset.value || (item.textContent ?? "").trim() });
 }
 close();
 }, { signal });
 });

 content.querySelectorAll<HTMLElement>(".context-menu-radio-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;
 const group = item.closest<HTMLElement>(".context-menu-radio-group") || content;
 group.querySelectorAll<HTMLElement>(".context-menu-radio-item").forEach((other) => {
 other.setAttribute("aria-checked", "false");
 });
 item.setAttribute("aria-checked", "true");
 emit<{ value: string; checked?: boolean }>(menu, "contextmenuaction", {
 value: item.dataset.value || (item.textContent ?? "").trim(),
 checked: true,
 });
 close();
 }, { signal });
 });

 content.querySelectorAll<HTMLElement>(".context-menu-sub").forEach((sub) => {
 const subTrigger = sub.querySelector<HTMLElement>(":scope > .context-menu-sub-trigger");
 const subContent = sub.querySelector<HTMLElement>(":scope > .context-menu-sub-content");
 if (!subTrigger || !subContent) return;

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

 subTrigger.setAttribute("aria-haspopup", "menu");
 subTrigger.setAttribute("aria-expanded", "false");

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

 subContent.querySelectorAll<HTMLElement>(".context-menu-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;
 emit<{ value: string; checked?: boolean }>(menu, "contextmenuaction", { value: item.dataset.value || (item.textContent ?? "").trim() });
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

 return { destroy };
});
