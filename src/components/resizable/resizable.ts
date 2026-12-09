import { createComponent, type ComponentController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";

export type ResizableController = ComponentController;

interface HandleMeta {
 handle: HTMLElement;
 beforeIndex: number;
 afterIndex: number;
}

const MIN = 10;

function mount(group: HTMLElement): ResizableController {
 const noop: ResizableController = { destroy(): void {} };

 // Nested groups are not supported: their panels live inside another
 // group's panel and the two resizers would fight for layout.
 if (group.parentElement?.closest(".resizable-group")) return noop;

 const vertical = group.classList.contains("resizable-vertical");
 const children = Array.from(group.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
 const panels = children.filter((el) => el.classList.contains("resizable-panel"));
 const handles = children.filter((el) => el.classList.contains("resizable-handle"));
 if (!panels.length || !handles.length) return noop;

 const sizes = panels.map((panel) => Number(panel.dataset.defaultSize) || 100 / panels.length);
 const meta: HandleMeta[] = [];
 const listeners: Array<() => void> = [];

 const resize = (beforeIndex: number, afterIndex: number, before: number): void => {
 const combined = sizes[beforeIndex] + sizes[afterIndex];
 const lower = Math.min(MIN, combined / 2);
 const upper = Math.max(lower, combined - lower);
 const clamped = Math.max(lower, Math.min(upper, before));
 sizes[beforeIndex] = clamped;
 sizes[afterIndex] = combined - clamped;
 apply();
 };

 const updateHandleAttributes = (): void => {
 meta.forEach(({ handle, beforeIndex, afterIndex }) => {
 const before = Math.round(sizes[beforeIndex]);
 const after = Math.round(sizes[afterIndex]);
 handle.setAttribute("aria-valuenow", String(before));
 handle.setAttribute("aria-valuetext", `${before}% / ${after}%`);
 });
 };

 // Panels must share the space left by the handles, otherwise their
 // percentages add up to more than the group and the last one clips.
 const handlesTotal = handles.reduce((sum: number, handle) => {
 const rect = handle.getBoundingClientRect();
 return sum + (vertical ? rect.height : rect.width);
 }, 0);
 group.style.setProperty("--resizable-handles-total", `${handlesTotal}px`);

 const apply = (): void => {
 panels.forEach((panel, index) => {
 const basis = `calc((100% - var(--resizable-handles-total)) * ${sizes[index] / 100})`;
 if (vertical) {
 panel.style.height = basis;
 panel.style.width = "";
 } else {
 panel.style.width = basis;
 panel.style.height = "";
 }
 });
 updateHandleAttributes();
 };

 handles.forEach((handle) => {
 const index = children.indexOf(handle);
 let beforeIndex = -1;
 let afterIndex = -1;

 for (let i = index - 1; i >= 0; i--) {
 const panelIndex = panels.indexOf(children[i]);
 if (panelIndex >= 0) { beforeIndex = panelIndex; break; }
 }
 for (let i = index + 1; i < children.length; i++) {
 const panelIndex = panels.indexOf(children[i]);
 if (panelIndex >= 0) { afterIndex = panelIndex; break; }
 }
 if (beforeIndex < 0 || afterIndex < 0) return;

 meta.push({ handle, beforeIndex, afterIndex });
 handle.setAttribute("role", "separator");
 handle.setAttribute("aria-label", t("resizable.label", resolveLocale(group).language));
 handle.tabIndex = 0;
 handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
 handle.setAttribute("aria-valuemin", String(MIN));
 handle.setAttribute("aria-valuemax", String(100 - MIN));

 let start = 0;
 let startBefore = 0;
 let dragging = false;

 const onPointerDown = (event: PointerEvent): void => {
 start = vertical ? event.clientY : event.clientX;
 startBefore = sizes[beforeIndex];
 dragging = true;
 handle.setAttribute("data-dragging", "");
 handle.setPointerCapture(event.pointerId);
 event.preventDefault();
 };

 const onPointerMove = (event: PointerEvent): void => {
 if (!dragging) return;
 const rect = group.getBoundingClientRect();
 const total = vertical ? rect.height : rect.width;
 const current = vertical ? event.clientY : event.clientX;
 const delta = ((current - start) / total) * 100;
 resize(beforeIndex, afterIndex, startBefore + delta);
 };

 const onKeyDown = (event: KeyboardEvent): void => {
 const step = event.shiftKey ? 10 : 2;
 const decrease = event.key === "ArrowLeft" || event.key === "ArrowUp";
 const increase = event.key === "ArrowRight" || event.key === "ArrowDown";
 if (!decrease && !increase) return;
 event.preventDefault();
 resize(beforeIndex, afterIndex,
 sizes[beforeIndex] + (increase ? step : -step));
 };

 const stop = (event: PointerEvent): void => {
 dragging = false;
 handle.removeAttribute("data-dragging");
 if (event.pointerId != null && handle.hasPointerCapture?.(event.pointerId)) {
 handle.releasePointerCapture(event.pointerId);
 }
 };

 handle.addEventListener("pointerdown", onPointerDown);
 handle.addEventListener("pointermove", onPointerMove);
 handle.addEventListener("keydown", onKeyDown);
 handle.addEventListener("pointerup", stop);
 handle.addEventListener("pointercancel", stop);
 listeners.push(
 () => handle.removeEventListener("pointerdown", onPointerDown),
 () => handle.removeEventListener("pointermove", onPointerMove),
 () => handle.removeEventListener("keydown", onKeyDown),
 () => handle.removeEventListener("pointerup", stop),
 () => handle.removeEventListener("pointercancel", stop),
 );
 });

 apply();

 return {
 destroy(): void {
 for (const remove of listeners) remove();
 listeners.length = 0;
 },
 };
}

export const Resizable = createComponent<HTMLElement, ResizableController>(".resizable-group", mount);
