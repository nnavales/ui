import { createComponent, type ComponentApi, type ComponentController, type ElementController, type OpenableController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";

export type PopoverVariant = "popover" | "tooltip" | "hover-card";

export type PopoverChangeDetail = { open: boolean };

export type PopoverOptions = {
  trigger: string | Node;
  content: string | Node;
  variant?: PopoverVariant;
  label?: string;
  className?: string;
};

export type PopoverController = ComponentController & OpenableController;

export type PopoverApi = ComponentApi<HTMLElement, PopoverController> & {
  create(options: PopoverOptions): HTMLElement;
  mount(container: HTMLElement | null, options: PopoverOptions): ElementController<PopoverController> | null;
};

let uid = 0;

const targetNode = (event: Event): Node | null => (event.target instanceof Node ? event.target : null);

const component = createComponent<HTMLElement, PopoverController>(
 ".popover, .tooltip, .hover-card",
 (host) => {
 const isTooltip = host.classList.contains("tooltip");
 const isHoverCard = host.classList.contains("hover-card");
 const hoverDriven = isTooltip || isHoverCard;

 const trigger = host.querySelector<HTMLElement>(
 ":scope > .popover-trigger, :scope > .tooltip-trigger, :scope > .hover-card-trigger"
 ) || host.querySelector<HTMLElement>(
 ".popover-trigger, .tooltip-trigger, .hover-card-trigger, button, a, [tabindex]"
 );
 if (!trigger) return {
  open() {},
  close() {},
  toggle() {},
  isOpen: () => false,
  destroy() {
   host.removeAttribute("data-open");
  },
 };

 let content = host.querySelector<HTMLElement>(
 ".popover-content, .tooltip-content, .hover-card-content"
 );
 if (!content) {
  const contentClass = isTooltip ? "tooltip-content" : isHoverCard ? "hover-card-content" : "popover-content";
  content = document.createElement("div");
  content.className = contentClass;
  Array.from(host.children).forEach((child) => {
   if (child !== trigger) content!.appendChild(child);
  });
  host.appendChild(content);
 }

 const controller = new AbortController();
 const { signal } = controller;
 let closeTimer: ReturnType<typeof setTimeout> | undefined;
 const frames: number[] = [];

 const align = host.dataset.align || "center";
 const gap = 8;
 const sideClass = ["top", "bottom", "left", "right"]
  .find((name) => ["tooltip", "popover", "hover-card"]
  .some((prefix) => host.classList.contains(`${prefix}-${name}`)));
 const preferredSide = host.dataset.side || sideClass ||
  (isTooltip ? "top" : "bottom");

 const isOpen = (): boolean => host.hasAttribute("data-open");

 const contentId = `popover-content-${++uid}`;
 if (!content.id) content.id = contentId;
 trigger.setAttribute("aria-controls", content.id);
 if (hoverDriven) {
  trigger.setAttribute("aria-describedby", content.id);
  if (isTooltip && !content.getAttribute("role")) content.setAttribute("role", "tooltip");
 }

 const position = (): void => {
 const t = trigger.getBoundingClientRect();
 const c = content.getBoundingClientRect();
 const vw = window.innerWidth;
 const vh = window.innerHeight;

 let top = NaN;
 let left = NaN;
 let side = preferredSide;

 if (preferredSide === "left" || preferredSide === "right") {
 top = t.top + (t.height - c.height) / 2;
 if (preferredSide === "left") {
 left = t.left - gap - c.width;
 if (left < gap && t.right + gap + c.width < vw - gap) {
 left = t.right + gap;
 side = "right";
 }
 } else {
 left = t.right + gap;
 if (left + c.width > vw - gap && t.left - gap - c.width > gap) {
 left = t.left - gap - c.width;
 side = "left";
 }
 }
 } else if (preferredSide === "bottom") {
 top = t.bottom + gap;
 if (top + c.height > vh - gap && t.top - gap - c.height > gap) {
 top = t.top - gap - c.height;
 side = "top";
 }
 } else {
 top = t.top - gap - c.height;
 if (top < gap && t.bottom + gap + c.height < vh - gap) {
 top = t.bottom + gap;
 side = "bottom";
 }
 }

 if (side === "top" || side === "bottom") {
 if (align === "start") left = t.left;
 else if (align === "end") left = t.right - c.width;
 else left = t.left + (t.width - c.width) / 2;
 }

 left = Math.max(gap, Math.min(left, vw - c.width - gap));
 top = Math.max(gap, Math.min(top, vh - c.height - gap));

 content.style.top = `${top}px`;
 content.style.left = `${left}px`;
 content.setAttribute("data-placement", side);
 };

 const requestFrame = (callback: () => void): void => {
 frames.push(requestAnimationFrame(callback));
 };

 const open = (): void => {
 if (isOpen()) return;
 host.setAttribute("data-open", "");
 emit(host, "popoverchange", { open: true } satisfies PopoverChangeDetail);
 if (!hoverDriven) {
 trigger.setAttribute("aria-expanded", "true");
 const target = content.querySelector<HTMLElement>(
 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
 );
 if (target) requestFrame(() => { if (isOpen()) target.focus(); });
 }
 requestFrame(() => { if (isOpen()) position(); });
 };

 const close = (): void => {
 if (!isOpen()) return;
 clearTimeout(closeTimer);
 closeTimer = undefined;
 host.removeAttribute("data-open");
 if (!hoverDriven) trigger.setAttribute("aria-expanded", "false");
 emit(host, "popoverchange", { open: false } satisfies PopoverChangeDetail);
 };

 const destroy = (): void => {
 clearTimeout(closeTimer);
 closeTimer = undefined;
 for (const id of frames) cancelAnimationFrame(id);
 frames.length = 0;
 controller.abort();
 host.removeAttribute("data-open");
 trigger.setAttribute("aria-expanded", "false");
 content.removeAttribute("data-placement");
 };

 if (hoverDriven) {
 const cancelClose = (): void => { clearTimeout(closeTimer); closeTimer = undefined; open(); };
 host.addEventListener("pointerenter", cancelClose, { signal });
 host.addEventListener("pointerleave", () => {
 clearTimeout(closeTimer);
 closeTimer = setTimeout(close, 60);
 }, { signal });
 host.addEventListener("focusin", cancelClose, { signal });
 host.addEventListener("focusout", (event: FocusEvent) => {
 const related = event.relatedTarget;
 if (!(related instanceof Node) || !host.contains(related)) close();
 }, { signal });
 } else {
 trigger.setAttribute("aria-haspopup", "dialog");
 trigger.setAttribute("aria-expanded", "false");

 trigger.addEventListener("click", (event) => {
 event.stopPropagation();
 if (isOpen()) close();
 else open();
 }, { signal });
 }

 document.addEventListener("pointerdown", (event) => {
 if (isOpen() && !host.contains(targetNode(event))) {
 const hadFocus = host.contains(document.activeElement);
 close();
 if (hadFocus) trigger.focus();
 }
 }, { signal });

 document.addEventListener("keydown", (event) => {
 if (event.key !== "Escape" || !isOpen()) return;
 const hadFocus = host.contains(document.activeElement);
 close();
 if (hadFocus) trigger.focus();
 }, { signal });

 window.addEventListener("resize", () => { if (isOpen()) position(); }, { passive: true, signal });
 window.addEventListener("scroll", () => { if (isOpen()) position(); }, { passive: true, capture: true, signal });

 const toggle = (): void => {
 if (isOpen()) close();
 else open();
 };

 return { open, close, toggle, isOpen, destroy };
 }
);

function create(options: PopoverOptions): HTMLElement {
 const variant = options.variant ?? "popover";
 const root = document.createElement("div");
 root.className = variant + (options.className ? ` ${options.className}` : "");

 const trigger = options.trigger instanceof Node
 ? options.trigger
 : Object.assign(document.createElement("button"), {
 type: "button",
 className: `btn ${variant}-trigger`,
 textContent: options.trigger,
 });
 if (options.label && trigger instanceof HTMLElement && !trigger.getAttribute("aria-label")) {
 trigger.setAttribute("aria-label", options.label);
 }
 const content = document.createElement("div");
 content.className = `${variant}-content`;
 if (options.content instanceof Node) content.append(options.content);
 else content.textContent = options.content;
 root.append(trigger, content);
 return root;
}

function mountElement(container: HTMLElement | null, options: PopoverOptions): ElementController<PopoverController> | null {
 if (!container) return null;
 const el = create(options);
 container.appendChild(el);
 return component.init(el)[0] ?? null;
}

export const Popover: PopoverApi = {
 init: component.init,
 of: component.of,
 destroy: component.destroy,
 create,
 mount: mountElement,
};
