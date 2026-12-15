import { createComponent, type ComponentApi, type ComponentController, type ElementController, type OpenableController } from "../../internal/component.js";
import { emit, findAll } from "../../internal/dom.js";

export type ModalHost = HTMLElement;

export type ModalChangeDetail = { open: boolean };

export type ModalOptions = {
  id?: string;
  label?: string;
  className?: string;
  content?: string | Node;
};

export type ModalController = OpenableController & ComponentController;

type ModalState = {
 overlay: HTMLDivElement | null;
 trigger: HTMLElement | null;
 detachTimer: ReturnType<typeof setTimeout> | null;
};

const states = new WeakMap<ModalHost, ModalState>();
const triggerHandlers = new Map<HTMLElement, EventListener>();
const closeHandlers = new Map<HTMLElement, EventListener>();

const stateOf = (host: ModalHost): ModalState => {
 let state = states.get(host);
 if (!state) {
 state = { overlay: null, trigger: null, detachTimer: null };
 states.set(host, state);
 }
 return state;
};


const FOCUSABLE =
 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
const stack: ModalHost[] = [];
let uid = 0;
let previousBodyPadding = "";
let scrollbarGap = 0;

// Hiding the body scrollbar changes the viewport width and shifts the page.
// Compensate only while at least one modal is open, and restore whatever
// inline padding the consumer had before.
const lockScroll = (): void => {
 scrollbarGap = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
 previousBodyPadding = document.body.style.getPropertyValue("padding-inline-end");
 if (scrollbarGap) {
 document.body.style.setProperty(
 "padding-inline-end",
 `calc(${previousBodyPadding || "0px"} + ${scrollbarGap}px)`
 );
 }
 document.body.classList.add("modal-open");
};

const unlockScroll = (): void => {
 document.body.classList.remove("modal-open");
 if (previousBodyPadding) {
 document.body.style.setProperty("padding-inline-end", previousBodyPadding);
 } else {
 document.body.style.removeProperty("padding-inline-end");
 }
 previousBodyPadding = "";
 scrollbarGap = 0;
};

const focusable = (host: HTMLElement): HTMLElement[] =>
 Array.from(host.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);

const cancelDetachTimer = (host: ModalHost): void => {
 const state = states.get(host);
 if (state && state.detachTimer) {
 clearTimeout(state.detachTimer);
 state.detachTimer = null;
 }
};

const closeIfDetached = (host: ModalHost): void => {
 if (stack.includes(host) && !host.isConnected) close(host);
};

// A host moved in the DOM is allowed a short window to be reattached before
// the passive observer disposes of it. The prune() below is the authoritative
// cleanup used whenever modal state is consulted.
const scheduleDetachTimer = (host: ModalHost): void => {
 const state = stateOf(host);
 if (state.detachTimer) return;
 state.detachTimer = setTimeout(() => {
 state.detachTimer = null;
 closeIfDetached(host);
 }, 1000);
};

const prune = (): void => {
 [...stack].forEach((host) => {
 cancelDetachTimer(host);
 closeIfDetached(host);
 });
};

const hostsWithin = (node: Node): ModalHost[] =>
 stack.filter((host) => node === host ||
 (typeof node.contains === "function" && node.contains(host)));

let detachObserver: MutationObserver | null = null;
const ensureDetachObserver = (): void => {
 if (detachObserver || !document.body) return;
 detachObserver = new MutationObserver((records) => {
 records.forEach((record) => {
 record.removedNodes.forEach((node) => hostsWithin(node).forEach(scheduleDetachTimer));
 record.addedNodes.forEach((node) => hostsWithin(node).forEach(cancelDetachTimer));
 });
 });
 detachObserver.observe(document.body, { childList: true, subtree: true });
};

// Registered on first open, not at import time, so the module stays
// importable in non-DOM environments (SSR). The handler is a no-op
// while the stack is empty, so late registration changes no behavior.
let globalKeydownRegistered = false;
const ensureGlobalKeydown = (): void => {
 if (globalKeydownRegistered) return;
 globalKeydownRegistered = true;
 document.addEventListener("keydown", (event: KeyboardEvent) => {
  prune();
  if (!stack.length) return;
  const host = stack[stack.length - 1];

  if (event.key === "Escape") {
  // A floating layer inside the dialog owns Escape first; closing the
  // dialog at the same time leaves focus on a removed element.
  const openLayer = document.querySelector(
  '.dropdown-menu[data-open], .context-menu[data-open], .popover[data-open], ' +
  '.tooltip[data-open], .hover-card[data-open], ' +
  '.select[data-open], .combobox[data-open]'
  );
  if (openLayer && host.contains(openLayer)) return;
  event.preventDefault();
  close(host);
  return;
  }

  if (event.key === "Tab") {
  const items = focusable(host);
  if (!items.length) {
  event.preventDefault();
  return;
  }
  const first = items[0];
  const last = items[items.length - 1];

  if (event.shiftKey && document.activeElement === first) {
  event.preventDefault();
  last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
  event.preventDefault();
  first.focus();
  } else if (!host.contains(document.activeElement)) {
  event.preventDefault();
  first.focus();
  }
  }
 });
};

const open = (host: HTMLElement | null | undefined, trigger?: HTMLElement | null): void => {
 if (!host) return;
 ensureGlobalKeydown();
 const modalHost = host;
 if (stack.includes(modalHost)) return;
 ensureDetachObserver();
 prune();

 const state = stateOf(modalHost);
 let overlay = state.overlay;
 if (!overlay) {
 overlay = document.createElement("div");
 overlay.className = "modal-overlay";
 overlay.addEventListener("click", () => close(modalHost));
 state.overlay = overlay;
 }
 document.body.appendChild(overlay);

 modalHost.hidden = false;
 modalHost.setAttribute("data-open", "");

 if (!stack.length) lockScroll();
 stack.push(modalHost);

 const target = modalHost.querySelector<HTMLElement>("[autofocus]") || focusable(modalHost)[0];
 // A scrollable dialog must open at the top: focusing a footer button
 // otherwise scrolls its own content into view before the user reads it.
 const scrollEl = modalHost.querySelector(".simplebar-content-wrapper") || modalHost;
 scrollEl.scrollTop = 0;
 if (target) target.focus({ preventScroll: true });

 if (trigger && trigger !== modalHost) {
 trigger.setAttribute("aria-expanded", "true");
 trigger.setAttribute("aria-haspopup", "dialog");
 if (!modalHost.id) modalHost.id = `modal-${++uid}`;
 trigger.setAttribute("aria-controls", modalHost.id);
 stateOf(modalHost).trigger = trigger;
 }

 emit(modalHost, "modalchange", { open: true } satisfies ModalChangeDetail);
};

const close = (host: HTMLElement | null | undefined): void => {
 if (!host) return;
 const modalHost = host;
 if (!stack.includes(modalHost)) return;

 cancelDetachTimer(modalHost);
 modalHost.removeAttribute("data-open");
 modalHost.hidden = true;
 const state = stateOf(modalHost);
 if (state.overlay) state.overlay.remove();

 stack.splice(stack.indexOf(modalHost), 1);
 if (!stack.length) unlockScroll();

 const trigger = state.trigger;
 if (trigger) {
 trigger.setAttribute("aria-expanded", "false");
 trigger.focus();
 state.trigger = null;
 }

 emit(modalHost, "modalchange", { open: false } satisfies ModalChangeDetail);
};

export type ModalApi = ComponentApi<ModalHost, ModalController> & {
 open(host: HTMLElement | null | undefined, trigger?: HTMLElement | null): void;
 close(host: HTMLElement | null | undefined): void;
 create(options?: ModalOptions): HTMLElement;
 mount(container: HTMLElement | null, options?: ModalOptions): ElementController<ModalController> | null;
};

const modal = createComponent<ModalHost, ModalController>(".modal, .dialog", (host) => {
 host.hidden = true;
 return {
 open: (): void => open(host),
 close: (): void => close(host),
 toggle: (): void => { if (stack.includes(host)) close(host); else open(host); },
 isOpen: (): boolean => stack.includes(host),
 destroy: (): void => destroyHost(host),
 };
});

const destroyHost = (host: ModalHost): void => {
 close(host);
 cancelDetachTimer(host);
 const state = states.get(host);
 if (state && state.overlay) state.overlay.remove();
 states.delete(host);
};

const bindTriggers = (root: ParentNode): void => {
 findAll<HTMLElement>(root, ".modal-open").forEach((trigger) => {
 if (triggerHandlers.has(trigger)) return;
 trigger.setAttribute("aria-expanded", "false");
 trigger.setAttribute("aria-haspopup", "dialog");
 const targetId = trigger.getAttribute("data-modal-target");
 if (targetId) trigger.setAttribute("aria-controls", targetId);
 const onClick = (event: Event): void => {
 event.stopPropagation();
 const host = targetId ? document.getElementById(targetId) : null;
 open(host, trigger);
 };
 triggerHandlers.set(trigger, onClick);
 trigger.addEventListener("click", onClick);
 });
};

const bindCloseButtons = (root: ParentNode): void => {
 findAll<HTMLElement>(root, ".modal-close").forEach((button) => {
 if (closeHandlers.has(button)) return;
 const onClick = (): void => {
 close(button.closest<HTMLElement>(".modal, .dialog"));
 };
 closeHandlers.set(button, onClick);
 button.addEventListener("click", onClick);
 });
};

const init = (root: ParentNode = document): ElementController<ModalController>[] => {
 const controllers = modal.init(root);
 bindTriggers(root);
 bindCloseButtons(root);
 return controllers;
};

const unbind = (root: ParentNode, selector: string, handlers: Map<HTMLElement, EventListener>): void => {
 findAll<HTMLElement>(root, selector).forEach((el) => {
 const handler = handlers.get(el);
 if (!handler) return;
 el.removeEventListener("click", handler);
 handlers.delete(el);
 });
};

const destroy = (root: ParentNode = document): void => {
 unbind(root, ".modal-open", triggerHandlers);
 unbind(root, ".modal-close", closeHandlers);
 modal.destroy(root);
};

function create(options: ModalOptions = {}): HTMLElement {
 const host = document.createElement("div");
 host.className = "modal" + (options.className ? ` ${options.className}` : "");
 if (options.id) host.id = options.id;
 host.hidden = true;
 host.setAttribute("role", "dialog");
 host.setAttribute("aria-modal", "true");
 if (options.label) host.setAttribute("aria-label", options.label);
 const content = document.createElement("div");
 content.className = "stack";
 content.style.gap = "var(--spacing-3)";
 if (options.content instanceof Node) content.append(options.content);
 else if (options.content) content.textContent = options.content;
 host.append(content);
 return host;
}

function mountElement(container: HTMLElement | null, options: ModalOptions = {}): ElementController<ModalController> | null {
 if (!container) return null;
 const host = create(options);
 container.appendChild(host);
 return init(host)[0] ?? null;
}

export const Modal: ModalApi = {
 open,
 close,
 init,
 destroy,
 of: modal.of,
 create,
 mount: mountElement,
};
