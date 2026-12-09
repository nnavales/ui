import { createComponent } from "../../internal/component.js";
import { Icons } from "../icon/icons.js";

type TextareaWrapper = HTMLElement;

export interface TextareaController {
 destroy(): void;
}


const GRIP_PX = 20;
const DEFAULT_MIN_HEIGHT = 80;
let dragCount = 0;
const activeDrags = new Map<TextareaWrapper, () => void>();
const initialized = new WeakSet<HTMLElement>();
let detachObserver: MutationObserver | null = null;

const ensureDetachObserver = (): void => {
 if (detachObserver || !document.body) return;
 detachObserver = new MutationObserver(() => {
 activeDrags.forEach((release, wrapper) => {
 if (!wrapper.isConnected) release();
 });
 });
 detachObserver.observe(document.body, { childList: true, subtree: true });
};

const Textarea = createComponent<HTMLElement, TextareaController>(".textarea-wrapper, .textarea", (el) => {
 ensureDetachObserver();

 let wrapper: TextareaWrapper;
 let textarea: HTMLTextAreaElement | null;

 if (el instanceof HTMLTextAreaElement) {
  wrapper = (el.closest(".textarea-wrapper") as TextareaWrapper | null) ?? (() => {
   const next = document.createElement("div");
   next.className = "textarea-wrapper";
   el.parentNode?.insertBefore(next, el);
   next.append(el);
   return next;
  })();
  textarea = el;
 } else {
  wrapper = el;
  textarea = wrapper.querySelector<HTMLTextAreaElement>(".textarea");
 }

 if (initialized.has(wrapper)) return { destroy: (): void => {} };
 initialized.add(wrapper);

 if (!wrapper.querySelector(".textarea-grip")) {
  wrapper.appendChild(Icons.create("resize", "textarea-grip"));
 }

 if (!textarea || textarea.disabled) return { destroy: (): void => {} };

 let startY = 0;
 let startHeight = 0;
 let minHeight = DEFAULT_MIN_HEIGHT;
 let activePointerId: number | null = null;

 const release = (): void => {
 if (!activeDrags.has(wrapper)) return;
 activeDrags.delete(wrapper);
 document.removeEventListener("pointermove", onMove);
 document.removeEventListener("pointerup", onUp);
 document.removeEventListener("pointercancel", onUp);
 if (activePointerId !== null) {
 activePointerId = null;
 dragCount = Math.max(0, dragCount - 1);
 if (dragCount === 0) document.body.style.userSelect = "";
 }
 };

 const onMove = (event: PointerEvent): void => {
 if (!wrapper.isConnected) { release(); return; }
 if (activePointerId !== null && event.pointerId !== activePointerId) return;
 const next = Math.max(minHeight, startHeight + event.clientY - startY);
 textarea.style.height = `${next}px`;
 };

 const onUp = (event: PointerEvent): void => {
 if (event && activePointerId !== null && event.pointerId !== activePointerId) return;
 release();
 };

 const onDown = (event: PointerEvent): void => {
 if (activePointerId !== null) return;
 const rect = wrapper.getBoundingClientRect();
 const inGrip =
 event.clientX >= rect.right - GRIP_PX && event.clientY >= rect.bottom - GRIP_PX;

 if (!inGrip) return;

 event.preventDefault();
 activePointerId = event.pointerId;
 minHeight = parseFloat(getComputedStyle(textarea).minHeight) || DEFAULT_MIN_HEIGHT;
 startY = event.clientY;
 startHeight = textarea.getBoundingClientRect().height;
 dragCount += 1;
 if (dragCount === 1) document.body.style.userSelect = "none";
 activeDrags.set(wrapper, release);
 ensureDetachObserver();
 document.addEventListener("pointermove", onMove);
 document.addEventListener("pointerup", onUp);
 document.addEventListener("pointercancel", onUp);
 };
 wrapper.addEventListener("pointerdown", onDown);

 return {
 destroy: (): void => {
  const release = activeDrags.get(wrapper);
  if (release) release();
  wrapper.removeEventListener("pointerdown", onDown);
  initialized.delete(wrapper);
 },
 };
});

export { Textarea };
