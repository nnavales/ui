import { createComponent, type ComponentController, type ValueController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";

export type DragAxis = "x" | "y";

export type CarouselController = ComponentController & ValueController<number> & {
 element: HTMLElement;
 next: () => void;
 prev: () => void;
 goTo: (index: number) => void;
 getIndex: () => number;
 getCount: () => number;
};

export type CarouselChangeDetail = { value: number; index: number; count: number };

type CarouselState = {
 index: number;
 base: number;
 dragging: boolean;
 pointerId: number | null;
 startX: number;
 startY: number;
 axis: DragAxis | null;
};

const AXIS_LOCK_PX = 4;
const EDGE_RESISTANCE = 0.35;
const SWIPE_MIN_PX = 80;
const SWIPE_RATIO = 0.2;

const ICONS = {
 previous: Icons.chevronLeft,
 next: Icons.chevronRight,
};

function mount(host: HTMLElement): CarouselController {
 const noop: CarouselController = {
 element: host,
 next(): void {},
 prev(): void {},
 goTo(): void {},
 getIndex(): number { return 0; },
 getCount(): number { return 0; },
 getValue(): number { return 0; },
 setValue(): void {},
 destroy(): void {},
 };

 const items = Array.from(host.querySelectorAll<HTMLElement>(".carousel-item"));
 if (!items.length) return noop;

 let viewport = host.querySelector<HTMLElement>(".carousel-viewport");
 let content = host.querySelector<HTMLElement>(".carousel-content");
 if (!viewport || !content) {
  if (!viewport) {
   viewport = document.createElement("div");
   viewport.className = "carousel-viewport";
   host.prepend(viewport);
  }
  if (!content) {
   content = document.createElement("div");
   content.className = "carousel-content";
   viewport.appendChild(content);
  }
  items.forEach((item) => content!.appendChild(item));
 }

 if (
  host.dataset.controls !== "false" &&
  !host.querySelector(".carousel-controls") &&
  !host.querySelector(".carousel-prev") &&
  !host.querySelector(".carousel-next")
 ) {
  const controls = document.createElement("div");
  controls.className = "carousel-controls";
  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "btn btn-icon carousel-prev";
  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "btn btn-icon carousel-next";
  controls.append(prevBtn);
  if (host.dataset.dots !== "false" && !host.querySelector(".carousel-dots")) {
   const dots = document.createElement("div");
   dots.className = "carousel-dots";
   controls.append(dots);
  }
  controls.append(nextBtn);
  host.append(controls);
 }

 const previous = host.querySelector<HTMLButtonElement>(".carousel-prev");
 const next = host.querySelector<HTMLButtonElement>(".carousel-next");
 const dotsSlot = host.querySelector<HTMLElement>(".carousel-dots");
 const perView = Math.max(
 1,
 parseFloat(getComputedStyle(host).getPropertyValue("--carousel-per-view")) || 1
 );
 const spacing = Math.max(0, parseFloat(getComputedStyle(content).columnGap) || 0);
 const listeners: Array<() => void> = [];
 const lang = resolveLocale(host).language;

 const applySizing = (): void => {
 if (perView <= 1) {
 content.style.removeProperty("--carousel-basis");
 return;
 }
 const width = (viewport.clientWidth - (perView - 1) * spacing) / perView;
 content.style.setProperty("--carousel-basis", `${Math.max(1, width)}px`);
 };
 applySizing();
 viewport.tabIndex = 0;
 viewport.setAttribute("role", "region");
 viewport.setAttribute("aria-roledescription", "carousel");
 viewport.setAttribute("aria-label", host.getAttribute("aria-label") || t("carousel.label", lang));
 items.forEach((item, index) => {
 item.setAttribute("role", "group");
 item.setAttribute("aria-roledescription", "slide");
 item.setAttribute("aria-label", t("carousel.itemOf", lang).replace("{current}", String(index + 1)).replace("{total}", String(items.length)));
 });

 const live = document.createElement("span");
 live.className = "sr-only";
 live.setAttribute("aria-live", "polite");
 host.appendChild(live);

 if (previous && !previous.innerHTML.trim()) previous.innerHTML = ICONS.previous;
 if (next && !next.innerHTML.trim()) next.innerHTML = ICONS.next;

 const state: CarouselState = {
 index: 0,
 base: 0,
 dragging: false,
 pointerId: null,
 startX: 0,
 startY: 0,
 axis: null,
 };

 let dots: HTMLButtonElement[] = [];
 let dotCount = -1;

 const stepWidth = (): number => {
 // A hidden (display:none) item reports a width of 0, which would
 // turn the max-index math into Infinity/NaN and corrupt state.
 const width = items[0].getBoundingClientRect().width;
 return width ? width + spacing : 1;
 };

 const visibleSlides = (): number => {
 if (perView > 1) return perView;
 const viewportWidth = viewport.clientWidth;
 return Math.max(
 1,
 viewportWidth ? Math.round(viewportWidth / stepWidth()) : 1
 );
 };

 const getMaxIndex = (): number => Math.max(0, items.length - visibleSlides());

 const translate = (position: number): void => {
 content.style.transform = `translate3d(${position}px, 0, 0)`;
 };

 const render = (): void => {
 buildDots();
 state.base = -state.index * stepWidth();
 translate(state.base);
 if (previous) previous.disabled = state.index === 0;
 if (next) next.disabled = state.index === getMaxIndex();
 dots.forEach((dot, index) => {
 dot.setAttribute("aria-current", index === state.index ? "true" : "false");
 });
 const visible = visibleSlides();
 const last = Math.min(state.index + visible, items.length);
 live.textContent = visible > 1
 ? t("carousel.slidesOf", lang).replace("{start}", String(state.index + 1)).replace("{end}", String(last)).replace("{total}", String(items.length))
 : t("carousel.slideOf", lang).replace("{current}", String(state.index + 1)).replace("{total}", String(items.length));
 };

 const goTo = (index: number): void => {
 const target = Math.max(0, Math.min(getMaxIndex(), index));
 if (target === state.index) return;
 state.index = target;
 render();
 emit(host, "carouselchange", { value: state.index, index: state.index, count: items.length } satisfies CarouselChangeDetail);
 };

 const nextSlide = (): void => goTo(state.index + 1);
 const previousSlide = (): void => goTo(state.index - 1);

 const buildDots = (): void => {
 if (!dotsSlot) return;
 const count = getMaxIndex() + 1;
 if (count === dotCount) return;
 dotCount = count;
 const grouped = visibleSlides() > 1;
 dotsSlot.innerHTML = Array.from({ length: count }, (_, index) => {
 const target = grouped ? t("carousel.target.group", lang) : t("carousel.target.slide", lang);
 const label = t("carousel.goTo", lang).replace("{target}", target).replace("{index}", String(index + 1));
 return `<button class="carousel-dot" type="button" data-goto="${index}" aria-label="${label}"></button>`;
 }).join("");
 dots = Array.from(dotsSlot.querySelectorAll<HTMLButtonElement>("[data-goto]"));
 };

 if (dotsSlot) {
 buildDots();
 const onDotsClick = (event: MouseEvent): void => {
 const target = event.target;
 const dot = target instanceof Element
 ? target.closest<HTMLButtonElement>("[data-goto]")
 : null;
 if (dot) goTo(Number(dot.dataset.goto));
 };
 dotsSlot.addEventListener("click", onDotsClick);
 listeners.push(() => dotsSlot.removeEventListener("click", onDotsClick));
 }

 let dragWidth = 0;
 let dragMaxIndex = 0;

 const onPointerDown = (event: PointerEvent): void => {
 if (event.pointerType === "mouse" && event.button !== 0) return;
 state.dragging = true;
 state.pointerId = event.pointerId;
 state.startX = event.clientX;
 state.startY = event.clientY;
 state.axis = null;
 dragWidth = stepWidth();
 dragMaxIndex = getMaxIndex();
 state.base = -state.index * dragWidth;
 };

 const onPointerMove = (event: PointerEvent): void => {
 if (!state.dragging || event.pointerId !== state.pointerId) return;
 const dx = event.clientX - state.startX;
 const dy = event.clientY - state.startY;

 if (!state.axis) {
 if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
 state.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
 if (state.axis === "x") {
 content.setAttribute("data-dragging", "");
 // Pointer capture is an enhancement; a failed capture still
 // allows dragging while the pointer stays over the content.
 try {
 content.setPointerCapture(event.pointerId);
 } catch (_) {
 // Drag continues without capture; no recovery needed.
 }
 }
 }
 if (state.axis !== "x") return;

 event.preventDefault();
 let offset = dx;
 if ((state.index === 0 && offset > 0) || (state.index === dragMaxIndex && offset < 0)) {
 offset *= EDGE_RESISTANCE;
 }
 translate(state.base + offset);
 };

 const endDrag = (event: PointerEvent): void => {
 if (!state.dragging) return;
 const axis = state.axis;
 const dx = event.clientX - state.startX;
 state.dragging = false;
 state.axis = null;
 state.pointerId = null;
 content.removeAttribute("data-dragging");

 if (event.type === "pointercancel" || axis !== "x") {
 render();
 return;
 }
 const threshold = Math.min(SWIPE_MIN_PX, dragWidth * SWIPE_RATIO);
 if (dx < -threshold) nextSlide();
 else if (dx > threshold) previousSlide();
 else render();
 };

 const onKeyDown = (event: KeyboardEvent): void => {
 if (event.key === "ArrowRight") {
 event.preventDefault();
 nextSlide();
 } else if (event.key === "ArrowLeft") {
 event.preventDefault();
 previousSlide();
 }
 };

 content.addEventListener("pointerdown", onPointerDown);
 content.addEventListener("pointermove", onPointerMove);
 content.addEventListener("pointerup", endDrag);
 content.addEventListener("pointercancel", endDrag);
 viewport.addEventListener("keydown", onKeyDown);
 listeners.push(
 () => content.removeEventListener("pointerdown", onPointerDown),
 () => content.removeEventListener("pointermove", onPointerMove),
 () => content.removeEventListener("pointerup", endDrag),
 () => content.removeEventListener("pointercancel", endDrag),
 () => viewport.removeEventListener("keydown", onKeyDown),
 );

 const onPreviousClick = (): void => previousSlide();
 const onNextClick = (): void => nextSlide();
 if (previous) {
 previous.addEventListener("click", onPreviousClick);
 listeners.push(() => previous.removeEventListener("click", onPreviousClick));
 }
 if (next) {
 next.addEventListener("click", onNextClick);
 listeners.push(() => next.removeEventListener("click", onNextClick));
 }

 const onResize = (): void => {
 applySizing();
 state.index = Math.min(state.index, getMaxIndex());
 render();
 };
 window.addEventListener("resize", onResize, { passive: true });
 listeners.push(() => window.removeEventListener("resize", onResize));

 render();

 return {
 element: host,
 next: nextSlide,
 prev: previousSlide,
 goTo,
 getIndex: () => state.index,
 getCount: () => items.length,
 getValue: () => state.index,
 setValue: (index: number) => goTo(index),
 destroy(): void {
 for (const remove of listeners) remove();
 listeners.length = 0;
 },
 };
}

export const Carousel = createComponent<HTMLElement, CarouselController>(".carousel", mount);
