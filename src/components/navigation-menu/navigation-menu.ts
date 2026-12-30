import { createComponent, type ComponentController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";

export type NavigationMenuController = ComponentController;

export type NavigationMenuChangeDetail = {
  open: boolean;
};

let uid = 0;

function mount(nav: HTMLElement): NavigationMenuController {
 const items = Array.from(nav.querySelectorAll<HTMLElement>(":scope .navigation-menu-item"));
 let indicator = nav.querySelector<HTMLElement>(":scope > .navigation-menu-indicator");
 if (!indicator && nav.hasAttribute("data-indicator")) {
  indicator = document.createElement("span");
  indicator.className = "navigation-menu-indicator";
  indicator.setAttribute("aria-hidden", "true");
  nav.appendChild(indicator);
 }
 let current: HTMLElement | null = null;
 let closeTimer: number | undefined;
 const listeners: Array<() => void> = [];

 const moveIndicator = (item: HTMLElement | null): void => {
 if (!indicator || !item) return;
 const navRect = nav.getBoundingClientRect();
 const control = item.querySelector<HTMLElement>(":scope > .navigation-menu-trigger, :scope > .navigation-menu-link");
 if (!control) return;
 const rect = control.getBoundingClientRect();

 const rowOffset = navRect.bottom - rect.bottom;
 indicator.style.width = `${rect.width}px`;
 indicator.style.transform =
 `translate(${rect.left - navRect.left}px, ${-rowOffset}px)`;
 indicator.style.opacity = "1";
 };

 const triggerOf = (item: HTMLElement): HTMLElement | null =>
 item.querySelector<HTMLElement>(":scope > .navigation-menu-trigger");

 const activeItem = (): HTMLElement | null =>
  items.find((item) => item.querySelector(':scope > .navigation-menu-link[aria-current="page"]')) ?? null;

 const restoreIndicator = (): void => {
  const active = activeItem();
  if (active) moveIndicator(active);
  else if (indicator) indicator.style.opacity = "0";
 };

 const clearActive = (): void => {
 items.forEach((other) => {
 other.querySelector<HTMLElement>(":scope > .navigation-menu-link")
 ?.removeAttribute("aria-current");
 });
 if (indicator) indicator.style.opacity = "0";
 };

 const open = (item: HTMLElement): void => {
 clearTimeout(closeTimer);
 if (current === item) return;
 const wasOpen = current !== null;
 if (current) {
 current.removeAttribute("data-open");
 triggerOf(current)?.setAttribute("aria-expanded", "false");
 }
 current = item;
 item.setAttribute("data-open", "");
 triggerOf(item)?.setAttribute("aria-expanded", "true");
 moveIndicator(item);
 if (!wasOpen) emit<NavigationMenuChangeDetail>(nav, "navigationmenuchange", { open: true });
 };

 const close = (): void => {
 if (!current) return;
 current.removeAttribute("data-open");
 triggerOf(current)?.setAttribute("aria-expanded", "false");
 current = null;
 restoreIndicator();
 emit<NavigationMenuChangeDetail>(nav, "navigationmenuchange", { open: false });
 };

 const uidPrefix = `navigation-${++uid}`;
 items.forEach((item, index) => {
 const directLink = item.querySelector<HTMLElement>(":scope > .navigation-menu-link");
 if (directLink) {
 const onClick = (): void => {
 close();
 clearActive();
 directLink.setAttribute("aria-current", "page");
 moveIndicator(item);
 };
 const onEnter = (): void => {
  clearTimeout(closeTimer);
  if (current) close();
  moveIndicator(item);
 };
 directLink.addEventListener("click", onClick);
 directLink.addEventListener("pointerenter", onEnter);
 directLink.addEventListener("focus", onEnter);
 listeners.push(
  () => directLink.removeEventListener("click", onClick),
  () => directLink.removeEventListener("pointerenter", onEnter),
  () => directLink.removeEventListener("focus", onEnter),
 );
 }

 const trigger = triggerOf(item);
 if (trigger) {
 const content = item.querySelector<HTMLElement>(":scope > .navigation-menu-content");
 if (content) {
 if (!content.id) content.id = `${uidPrefix}-content-${index}`;
 trigger.setAttribute("aria-controls", content.id);
 content.querySelectorAll<HTMLAnchorElement>("a.navigation-menu-link").forEach((link) => {
  const onContentLinkClick = (): void => close();
  link.addEventListener("click", onContentLinkClick);
  listeners.push(() => link.removeEventListener("click", onContentLinkClick));
 });
 }
 trigger.setAttribute("aria-haspopup", "menu");
 trigger.setAttribute("aria-expanded", "false");

 const onPointerEnter = (): void => open(item);
 const onFocus = (): void => open(item);
 const onClick = (event: MouseEvent): void => {
 event.stopPropagation();
 // Hover or focus already opened this panel; a click after that must not
 // close it. Only a keyboard activation (detail 0) on an already-open
 // trigger toggles, and a first click on touch opens it.
 if (event.detail === 0 && current === item) close();
 else open(item);
 };
 trigger.addEventListener("pointerenter", onPointerEnter);
 trigger.addEventListener("focus", onFocus);
 trigger.addEventListener("click", onClick);
 listeners.push(
 () => trigger.removeEventListener("pointerenter", onPointerEnter),
 () => trigger.removeEventListener("focus", onFocus),
 () => trigger.removeEventListener("click", onClick),
 );
 }
 });

 const onPointerLeave = (): void => {
 clearTimeout(closeTimer);
 closeTimer = setTimeout(() => {
 if (!nav.isConnected) {
 closeTimer = undefined;
 return;
 }
 if (current) close();
 else restoreIndicator();
 }, 60);
 };
 const onPointerEnter = (): void => clearTimeout(closeTimer);
 nav.addEventListener("pointerleave", onPointerLeave);
 nav.addEventListener("pointerenter", onPointerEnter);
 listeners.push(
 () => nav.removeEventListener("pointerleave", onPointerLeave),
 () => nav.removeEventListener("pointerenter", onPointerEnter),
 );

 const onOutsidePointerDown = (event: PointerEvent): void => {
 const target = event.target;
 if (!nav.contains(target instanceof Node ? target : null)) close();
 };

 const onKeyDown = (event: KeyboardEvent): void => {
 if (event.key === "Escape") {
 if (!current) return;
 close();
 return;
 }
 if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

 const triggers = items
 .map((item) => triggerOf(item))
 .filter((trigger): trigger is HTMLElement => trigger !== null);
 if (!triggers.length) return;

 const active = document.activeElement;
 const index = triggers.findIndex((trigger) => trigger === active);
 if (index < 0) return;

 event.preventDefault();
 const step = event.key === "ArrowRight" ? 1 : -1;
 const next = triggers[(index + step + triggers.length) % triggers.length];
 next.focus();
 const target = next.closest<HTMLElement>(".navigation-menu-item");
 if (target) open(target);
 };

 const onViewportChange = (): void => {
 if (current) moveIndicator(current);
 else restoreIndicator();
 };

 restoreIndicator();

 document.addEventListener("pointerdown", onOutsidePointerDown);
 document.addEventListener("keydown", onKeyDown);
 window.addEventListener("resize", onViewportChange, { passive: true });
 listeners.push(
 () => document.removeEventListener("pointerdown", onOutsidePointerDown),
 () => document.removeEventListener("keydown", onKeyDown),
 () => window.removeEventListener("resize", onViewportChange),
 );

 return {
 destroy(): void {
 clearTimeout(closeTimer);
 closeTimer = undefined;
 for (const remove of listeners) remove();
 listeners.length = 0;
 },
 };
}

export const NavigationMenu = createComponent<HTMLElement, NavigationMenuController>(".navigation-menu", mount);
