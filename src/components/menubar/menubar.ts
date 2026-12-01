import { createComponent } from "../../internal/component.js";
import { emit, isDisabled } from "../../internal/dom.js";

type MenubarController = {
 destroy(): void;
};

const SELECTOR =
 ".menubar-item, .menubar-sub-trigger, .menubar-checkbox-item, .menubar-radio-item";

const actionValue = (item: HTMLElement): string =>
 item.dataset.value || (item.textContent ?? "").trim();

let uid = 0;

const targetNode = (event: Event): Node | null => (event.target instanceof Node ? event.target : null);

export const Menubar = createComponent<HTMLElement, MenubarController>(".menubar", (menubar) => {
 const controller = new AbortController();
 const { signal } = controller;
 const timers: ReturnType<typeof setTimeout>[] = [];
 const frames: number[] = [];
 let current: HTMLElement | null = null;

 const requestFrame = (callback: () => void): void => {
 frames.push(requestAnimationFrame(callback));
 };

 const schedule = (callback: () => void, ms: number): ReturnType<typeof setTimeout> => {
 const id = setTimeout(callback, ms);
 timers.push(id);
 return id;
 };

 const contentOf = (menu: HTMLElement): HTMLElement | null =>
 menu.querySelector<HTMLElement>(":scope > .menubar-content");
 const triggerOf = (menu: HTMLElement): HTMLElement | null =>
 menu.querySelector<HTMLElement>(":scope > .menubar-trigger");
 const menus = Array.from(menubar.querySelectorAll<HTMLElement>(":scope > .menubar-menu"))
 .filter((menu) => triggerOf(menu) && contentOf(menu));

 const triggers = menus
 .map(triggerOf)
 .filter((trigger): trigger is HTMLElement => trigger !== null);
 const setActiveTrigger = (index: number): void => {
 triggers.forEach((trigger, i) => { trigger.tabIndex = i === index ? 0 : -1; });
 };
 setActiveTrigger(0);

 const uidPrefix = `menubar-${++uid}`;
 menubar.setAttribute("role", "menubar");
 menus.forEach((menu, menuIndex) => {
 const trigger = triggerOf(menu);
 if (trigger) trigger.setAttribute("role", "menuitem");
 const content = contentOf(menu);
 if (!content) return;
 content.setAttribute("role", "menu");
 content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el, index) => {
 if (!el.id) el.id = `${uidPrefix}-${menuIndex}-item-${index}`;
 if (!el.hasAttribute("role")) {
 el.setAttribute("role",
 el.classList.contains("menubar-checkbox-item") ? "menuitemcheckbox" :
 el.classList.contains("menubar-radio-item") ? "menuitemradio" : "menuitem");
 }
 });
 });

 const highlight = (menu: HTMLElement, item: HTMLElement | null): void => {
 const content = contentOf(menu);
 if (!content) return;
 content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
 if (el === item) {
 el.setAttribute("data-highlighted", "");
 content.setAttribute("aria-activedescendant", el.id);
 } else el.removeAttribute("data-highlighted");
 });
 if (!item) content.removeAttribute("aria-activedescendant");
 };

 const place = (menu: HTMLElement): void => {
 const trigger = triggerOf(menu);
 const content = contentOf(menu);
 if (!trigger || !content) return;

 const t = trigger.getBoundingClientRect();
 const c = content.getBoundingClientRect();
 const gap = 4;

 let top = t.bottom + gap;
 if (top + c.height > window.innerHeight - gap && t.top - gap - c.height > gap) {
 top = t.top - gap - c.height;
 }

 let left = t.left;
 if (left + c.width > window.innerWidth - gap) {
 left = Math.max(gap, window.innerWidth - c.width - gap);
 }

 content.style.top = `${top}px`;
 content.style.left = `${left}px`;
 };

 const closeMenu = (menu: HTMLElement | null): void => {
 if (!menu) return;
 const hadFocus = contentOf(menu)?.contains(document.activeElement);
 menu.removeAttribute("data-open");
 triggerOf(menu)?.setAttribute("aria-expanded", "false");
 if (hadFocus) triggerOf(menu)?.focus();
 highlight(menu, null);
 menu.querySelectorAll<HTMLElement>(".menubar-sub").forEach((sub) => {
 sub.removeAttribute("data-open");
 sub.querySelector(":scope > .menubar-sub-trigger")
 ?.setAttribute("aria-expanded", "false");
 });
 };

 const openMenu = (menu: HTMLElement): void => {
 if (current === menu) return;
 if (current) closeMenu(current);
 current = menu;
 menu.setAttribute("data-open", "");
 triggerOf(menu)?.setAttribute("aria-expanded", "true");
 const content = contentOf(menu);
 if (content) {
 content.tabIndex = -1;
 content.focus();
 const first = Array.from(content.querySelectorAll<HTMLElement>(SELECTOR))
 .find((el) => !isDisabled(el) && el.getClientRects().length);
 if (first) highlight(menu, first);
 }
 requestFrame(() => place(menu));
 };

 const toggle = (menu: HTMLElement): void => {
 if (current === menu) {
 closeMenu(menu);
 current = null;
 } else {
 openMenu(menu);
 }
 };

 menus.forEach((menu, menuIndex) => {
 const trigger = triggerOf(menu);
 const content = contentOf(menu);
 if (!trigger || !content) return;

 trigger.setAttribute("aria-haspopup", "menu");
 trigger.setAttribute("aria-expanded", "false");

 trigger.addEventListener("click", (event) => {
 event.stopPropagation();
 setActiveTrigger(menuIndex);
 toggle(menu);
 }, { signal });

 trigger.addEventListener("pointerenter", () => {
 if (current && current !== menu) openMenu(menu);
 }, { signal });

 content.querySelectorAll<HTMLElement>(".menubar-item, .menubar-checkbox-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;

 if (item.classList.contains("menubar-checkbox-item")) {
 const checked = item.getAttribute("aria-checked") === "true";
 item.setAttribute("aria-checked", String(!checked));
 emit(menubar, "menubaraction", {
 value: actionValue(item),
 checked: !checked,
 });
 } else {
 emit(menubar, "menubaraction", { value: actionValue(item) });
 }
 closeMenu(menu);
 current = null;
 }, { signal });
 });

 content.querySelectorAll<HTMLElement>(".menubar-radio-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;
 const group = item.closest(".menubar-radio-group") || content;
 group.querySelectorAll<HTMLElement>(".menubar-radio-item").forEach((other) => {
 other.setAttribute("aria-checked", "false");
 });
 item.setAttribute("aria-checked", "true");
 emit(menubar, "menubaraction", {
 value: actionValue(item),
 checked: true,
 });
 closeMenu(menu);
 current = null;
 }, { signal });
 });

 content.querySelectorAll<HTMLElement>(".menubar-sub").forEach((sub) => {
 const subTrigger = sub.querySelector<HTMLElement>(":scope > .menubar-sub-trigger");
 const subContent = sub.querySelector<HTMLElement>(":scope > .menubar-sub-content");
 if (!subTrigger || !subContent) return;

 let closeTimer: ReturnType<typeof setTimeout> | undefined;
 const placeSub = (): void => {
 const r = subTrigger.getBoundingClientRect();
 const s = subContent.getBoundingClientRect();
 const gap = 4;
 let left = r.right + gap;
 let top = r.top;

 if (left + s.width > window.innerWidth - gap) {
 left = Math.max(gap, r.left - s.width - gap);
 }
 if (top + s.height > window.innerHeight - gap) {
 top = Math.max(gap, window.innerHeight - s.height - gap);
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

 subContent.querySelectorAll<HTMLElement>(".menubar-item").forEach((item) => {
 item.addEventListener("click", () => {
 if (isDisabled(item)) return;
 emit(menubar, "menubaraction", { value: actionValue(item) });
 closeMenu(menu);
 current = null;
 }, { signal });
 });
 });
 });

 document.addEventListener("pointerdown", (event) => {
 if (current && !menubar.contains(targetNode(event))) {
 closeMenu(current);
 current = null;
 }
 }, { signal });

 document.addEventListener("keydown", (event) => {
 if (!current) {
 const active = document.activeElement;
 const activeIndex = active instanceof HTMLElement ? triggers.indexOf(active) : -1;
 if (activeIndex !== -1) {
 if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
 event.preventDefault();
 const step = event.key === "ArrowRight" ? 1 : -1;
 const nextIndex = (activeIndex + step + triggers.length) % triggers.length;
 setActiveTrigger(nextIndex);
 triggers[nextIndex].focus();
 return;
 }
 if (event.key === "Home" || event.key === "End") {
 event.preventDefault();
 const nextIndex = event.key === "Home" ? 0 : triggers.length - 1;
 setActiveTrigger(nextIndex);
 triggers[nextIndex].focus();
 return;
 }
 }
 return;
 }

 if (event.key === "Escape") {
 const trigger = triggerOf(current);
 closeMenu(current);
 current = null;
 trigger?.focus();
 return;
 }

 if (event.key === "ArrowDown" || event.key === "ArrowUp" ||
 event.key === "Enter" || event.key === " ") {
 const content = contentOf(current);
 if (!content) return;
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
 const active = items.findIndex((el) => el.hasAttribute("data-highlighted"));
 const step = event.key === "ArrowDown" ? 1 : -1;
 highlight(current, items[(active + step + items.length) % items.length]);
 return;
 }

 if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
 event.preventDefault();
 const index = menus.indexOf(current);
 const step = event.key === "ArrowRight" ? 1 : -1;
 const nextIndex = (index + step + menus.length) % menus.length;
 const next = menus[nextIndex];
 setActiveTrigger(nextIndex);
 openMenu(next);
 triggerOf(next)?.focus();
 }
 }, { signal });

 window.addEventListener("resize", () => { if (current) place(current); }, { passive: true, signal });
 window.addEventListener("scroll", () => { if (current) place(current); }, { passive: true, capture: true, signal });

 const destroy = (): void => {
 for (const id of timers) clearTimeout(id);
 timers.length = 0;
 for (const id of frames) cancelAnimationFrame(id);
 frames.length = 0;
 controller.abort();
 current = null;
 menubar.removeAttribute("data-open");
 };

 return { destroy };
});
