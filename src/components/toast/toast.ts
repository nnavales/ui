import { type ComponentApi, createComponent } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";

type ToastTarget = string | Element;

export type ToastActionOptions = {
 children?: string;
 onClick?: () => void;
};

export type ToastType = "default" | "success" | "info" | "warning" | "error" | "loading";

export type ToastOptions = {
 type?: ToastType;
 duration?: number | null;
 title?: string;
 description?: string;
 actionProps?: ToastActionOptions;
};

export type PromiseToastOptions = ToastOptions & {
 success?: ToastOptions;
 error?: ToastOptions;
};

type TimerState = {
 remaining: number;
 startedAt: number;
 handle: ReturnType<typeof setTimeout> | null;
 paused: number;
};

export type ToastController = { destroy(): void };

export type ToastAPI = ComponentApi<HTMLElement, ToastController> & {
 show: (options?: ToastOptions) => string;
 dismiss: (id: ToastTarget) => void;
 /** @deprecated use show() */
 add: (options?: ToastOptions) => string;
 /** @deprecated use dismiss() */
 close: (id: ToastTarget) => void;
 promise: <T>(
 promise: PromiseLike<T> | null | undefined,
 options?: PromiseToastOptions,
 ) => PromiseLike<T>;
 update: (id: ToastTarget, options: ToastOptions) => void;
};

const ICONS: Record<string, string | undefined> = {
 success: Icons.checkCircle,
 info: Icons.infoCircle,
 warning: Icons.alertTriangle,
 error: Icons.xCircle,
 loading: '<span class="spinner "></span>',
};

let viewport: HTMLElement | null = null;
let viewportObserver: MutationObserver | null = null;
let counter = 0;
const timers = new Map<string, TimerState>();

const schedule = (id: string, duration: number): void => {
 const previous = timers.get(id);
 if (previous && previous.handle) clearTimeout(previous.handle);
 if (!(duration > 0)) {
 timers.delete(id);
 return;
 }
 const state: TimerState = { remaining: duration, startedAt: 0, handle: null, paused: 0 };
 timers.set(id, state);
 state.startedAt = Date.now();
 state.handle = setTimeout(() => close(id), duration);
};

const pauseTimer = (id: string): void => {
 const state = timers.get(id);
 if (!state) return;
 if (state.paused === 0 && state.handle) {
 clearTimeout(state.handle);
 state.handle = null;
 state.remaining = Math.max(0, state.remaining - (Date.now() - state.startedAt));
 }
 state.paused += 1;
};

const resumeTimer = (id: string): void => {
 const state = timers.get(id);
 if (!state || state.paused === 0) return;
 state.paused -= 1;
 if (state.paused === 0 && !state.handle) {
 if (state.remaining <= 0) close(id);
 else {
 state.startedAt = Date.now();
 state.handle = setTimeout(() => close(id), state.remaining);
 }
 }
};

const ensureViewport = (): HTMLElement => {
 if (viewport) return viewport;
 viewport = document.querySelector<HTMLElement>(".toast-viewport");
 if (!viewport) {
 viewport = document.createElement("div");
 viewport.className = "toast-viewport";
 document.body.appendChild(viewport);
 }
 // A toast removed by hand (including while paused) still owns a timer
 // entry; clean it up instead of letting the Map grow forever.
 if (viewportObserver) viewportObserver.disconnect();
 viewportObserver = new MutationObserver((records) => {
 records.forEach((record) => {
 record.removedNodes.forEach((node) => {
 if (node instanceof Element && node.classList.contains("toast") &&
 !node.hasAttribute("data-leaving")) close(node);
 });
 });
 });
 viewportObserver.observe(viewport, { childList: true, subtree: true });
 return viewport;
};

const close = (id: ToastTarget): void => {
 const key = typeof id === "string" ? id : (id && id.id);
 const state = timers.get(key);
 if (state && state.handle) clearTimeout(state.handle);
 timers.delete(key);

 const el = typeof id === "string"
 ? document.getElementById(id)
 : id;
 if (!el || el.hasAttribute("data-leaving")) return;

 el.setAttribute("data-leaving", "");

 const remove = (): void => {
 clearTimeout(fallback);
 el.remove();
 if (viewport && !viewport.children.length) {
 viewport.remove();
 viewport = null;
 }
 };
 const fallback = setTimeout(remove, 300);
 el.addEventListener("animationend", remove, { once: true });
};

const component = createComponent<HTMLElement, ToastController>(".toast", (el) => {
 const id = el.id;
 const pause = (): void => pauseTimer(id);
 const resume = (): void => resumeTimer(id);
 const syncHeight = (): void => {
  el.style.setProperty("--toast-h", `${el.offsetHeight}px`);
 };
 el.addEventListener("pointerenter", pause);
 el.addEventListener("pointerleave", resume);
 el.addEventListener("focusin", pause);
 el.addEventListener("focusout", resume);
 const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncHeight) : null;
 ro?.observe(el);
 syncHeight();
 let destroyed = false;
 return {
 destroy(): void {
 if (destroyed) return;
 destroyed = true;
 ro?.disconnect();
 el.removeEventListener("pointerenter", pause);
 el.removeEventListener("pointerleave", resume);
 el.removeEventListener("focusin", pause);
 el.removeEventListener("focusout", resume);
 const timer = timers.get(id);
 if (timer && timer.handle) clearTimeout(timer.handle);
 timers.delete(id);
 },
 };
});

const setType = (el: Element, type: string): void => {
 for (const name of Array.from(el.classList)) {
  if (name.startsWith("toast-")) el.classList.remove(name);
 }
 el.classList.add(`toast-${type}`);
 el.setAttribute("role", type === "error" ? "alert" : "status");
};

const add = (options: ToastOptions = {}): string => {
 const host = ensureViewport();
 const id = `toast-${++counter}`;
 const type = options.type || "default";
 const duration = options.duration ?? 5000;

 const el = document.createElement("div");
 el.className = "toast";
 el.id = id;
 setType(el, type);

 if (ICONS[type]) {
 const icon = document.createElement("span");
 icon.className = "toast-icon";
 icon.setAttribute("aria-hidden", "true");
 icon.innerHTML = ICONS[type];
 el.appendChild(icon);
 }

 const content = document.createElement("div");
 content.className = "toast-content";

 if (options.title) {
 const title = document.createElement("p");
 title.className = "toast-title detail";
 title.textContent = options.title;
 content.appendChild(title);
 }
 if (options.description) {
 const description = document.createElement("p");
 description.className = "toast-description caption";
 description.textContent = options.description;
 content.appendChild(description);
 }
 el.appendChild(content);

 if (options.actionProps) {
 const actions = document.createElement("div");
 actions.className = "toast-actions";
 const button = document.createElement("button");
 button.className = "btn btn-secondary";
 button.type = "button";
 button.textContent = options.actionProps.children || t("common.action", resolveLocale(host).language);
 const onClick = options.actionProps.onClick;
 if (onClick) {
 button.addEventListener("click", () => {
 onClick();
 close(id);
 });
 }
 actions.appendChild(button);
 el.appendChild(actions);
 }

 const dismiss = document.createElement("button");
 dismiss.className = "btn btn-icon ";
 dismiss.type = "button";
 dismiss.setAttribute("aria-label", t("common.dismiss", resolveLocale(host).language));
 dismiss.innerHTML = Icons.x;
 dismiss.addEventListener("click", () => close(id));
 el.appendChild(dismiss);

 host.appendChild(el);
 component.init(el);
 schedule(id, duration);
 return id;
};

const promise = <T>(
 promise: PromiseLike<T> | null | undefined,
 options: PromiseToastOptions = {},
): PromiseLike<T> => {
 if (!promise || typeof promise.then !== "function") {
 throw new TypeError("toast.promise() expects a promise");
 }
 const id = add({ ...options, type: "loading", duration: 0 });
 return promise.then(
 (value) => {
 elUpdate(id, { ...(options.success || {}), type: "success" });
 return value;
 },
 (error) => {
 elUpdate(id, { ...(options.error || {}), type: "error" });
 throw error;
 }
 );
};

const elUpdate = (id: ToastTarget, options: ToastOptions): void => {
 const el = typeof id === "string" ? document.getElementById(id) : id;
 if (!el) return;
 setType(el, options.type || "default");
 const icon = el.querySelector<HTMLElement>(".toast-icon");
 const markup = options.type === undefined ? undefined : ICONS[options.type];
 if (icon && markup) icon.innerHTML = markup;
 const title = el.querySelector<HTMLElement>(".toast-title");
 if (title && options.title) title.textContent = options.title;
 const description = el.querySelector<HTMLElement>(".toast-description");
 if (description && options.description) description.textContent = options.description;
 schedule(el.id, options.duration ?? 5000);
};

export const Toast: ToastAPI = {
 init: component.init,
 of: component.of,
 destroy: component.destroy,
 show: add,
 dismiss: close,
 add,
 close,
 promise,
 update: elUpdate,
};
