(() => {
    "use strict";

    type DragAxis = "x" | "y";

    type CarouselAPI = {
        element: HTMLElement;
        next: () => void;
        prev: () => void;
        goTo: (index: number) => void;
        getIndex: () => number;
        getCount: () => number;
    };

    type CarouselElement = HTMLElement & {
        _carousel?: CarouselAPI;
    };

    type CarouselInstance = {
        host: CarouselElement;
        onResize: () => void;
        detachedAt?: number;
    };

    type CarouselState = {
        index: number;
        base: number;
        dragging: boolean;
        pointerId: number | null;
        startX: number;
        startY: number;
        axis: DragAxis | null;
    };

    type CarouselWindow = Window & {
        Carousel: { init(root?: ParentNode): void };
        Icons: { chevronLeft: string; chevronRight: string };
    };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const AXIS_LOCK_PX = 4;
    const EDGE_RESISTANCE = 0.35;
    const SWIPE_MIN_PX = 80;
    const SWIPE_RATIO = 0.2;

    const ICONS = {
        previous: (window as unknown as CarouselWindow).Icons.chevronLeft,
        next: (window as unknown as CarouselWindow).Icons.chevronRight,
    };

    const instances = new Set<CarouselInstance>();

    const eachInstance = (callback: (api: CarouselInstance) => void): void => {
        instances.forEach((api) => {
            // Keep detached instances registered: a host moved through a
            // DocumentFragment is often reattached a moment later.
            if (!api.host.isConnected) {
                if (!api.detachedAt) {
                    api.detachedAt = Date.now();
                    setTimeout(() => {
                        if (!api.host.isConnected) instances.delete(api);
                        else api.detachedAt = 0;
                    }, 1000);
                }
                return;
            }
            api.detachedAt = 0;
            callback(api);
        });
    };

    window.addEventListener("resize", () => eachInstance((api) => api.onResize()), { passive: true });

    function init(root: ParentNode = document): void {
        findAll(root, "[data-carousel]").forEach((node) => {
            const host = node as CarouselElement;
            if (host._carousel) return;

            const viewport = host.querySelector<HTMLElement>("[data-carousel-viewport]");
            const content = host.querySelector<HTMLElement>("[data-carousel-content]");
            const items = Array.from(host.querySelectorAll<HTMLElement>("[data-carousel-item]"));
            if (!viewport || !content || !items.length) return;

            const previous = host.querySelector<HTMLButtonElement>("[data-carousel-prev]");
            const next = host.querySelector<HTMLButtonElement>("[data-carousel-next]");
            const dotsSlot = host.querySelector<HTMLElement>("[data-carousel-dots]");
            const fixedPerView = host.dataset.perView
                ? Math.max(1, Number(host.dataset.perView) || 1)
                : null;
            const spacing = Math.max(0, Number(host.dataset.spacing) || 0);

            content.style.setProperty("--carousel-spacing", `${spacing}px`);

            const applySizing = (): void => {
                if (!fixedPerView) return;
                const width = (viewport.clientWidth - (fixedPerView - 1) * spacing) / fixedPerView;
                content.style.setProperty("--carousel-basis", `${Math.max(1, width)}px`);
            };
            applySizing();
            viewport.tabIndex = 0;
            viewport.setAttribute("role", "region");
            viewport.setAttribute("aria-roledescription", "carousel");
            viewport.setAttribute("aria-label", host.dataset.label || "Carousel");
            items.forEach((item, index) => {
                item.setAttribute("role", "group");
                item.setAttribute("aria-roledescription", "slide");
                item.setAttribute("aria-label", `${index + 1} of ${items.length}`);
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
                const viewportWidth = viewport.clientWidth;
                return fixedPerView || Math.max(
                    1,
                    viewportWidth ? Math.round(viewportWidth / stepWidth()) : 1
                );
            };

            const getMaxIndex = (): number => Math.max(0, items.length - visibleSlides());

            const buildDots = (): void => {
                if (!dotsSlot) return;
                const count = getMaxIndex() + 1;
                if (count === dotCount) return;
                dotCount = count;
                const grouped = visibleSlides() > 1;
                dotsSlot.innerHTML = Array.from({ length: count }, (_, index) =>
                    `<button class="carousel-dot" type="button" data-carousel-goto="${index}" ` +
                    `aria-label="Go to ${grouped ? "group" : "slide"} ${index + 1}"></button>`
                ).join("");
                dots = Array.from(dotsSlot.querySelectorAll<HTMLButtonElement>("[data-carousel-goto]"));
            };

            if (dotsSlot) {
                buildDots();
                dotsSlot.addEventListener("click", (event: MouseEvent) => {
                    const target = event.target;
                    const dot = target instanceof Element
                        ? target.closest<HTMLButtonElement>("[data-carousel-goto]")
                        : null;
                    if (dot) goTo(Number(dot.dataset.carouselGoto));
                });
            }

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
                    if (index === state.index) dot.setAttribute("data-active", "");
                    else dot.removeAttribute("data-active");
                    dot.setAttribute("aria-current", index === state.index ? "true" : "false");
                });
                const visible = visibleSlides();
                live.textContent = visible > 1
                    ? `Slides ${state.index + 1}–${Math.min(state.index + visible, items.length)} of ${items.length}`
                    : `Slide ${state.index + 1} of ${items.length}`;
            };

            const goTo = (index: number): void => {
                const target = Math.max(0, Math.min(getMaxIndex(), index));
                if (target === state.index) return;
                state.index = target;
                render();
                host.dispatchEvent(
                    new CustomEvent("carouselchange", {
                        detail: { index: state.index, count: items.length },
                        bubbles: true,
                    })
                );
            };

            const nextSlide = (): void => goTo(state.index + 1);
            const previousSlide = (): void => goTo(state.index - 1);

            let dragWidth = 0;
            let dragMaxIndex = 0;

            content.addEventListener("pointerdown", (event: PointerEvent) => {
                if (event.pointerType === "mouse" && event.button !== 0) return;
                state.dragging = true;
                state.pointerId = event.pointerId;
                state.startX = event.clientX;
                state.startY = event.clientY;
                state.axis = null;
                dragWidth = stepWidth();
                dragMaxIndex = getMaxIndex();
                state.base = -state.index * dragWidth;
            });

            content.addEventListener("pointermove", (event: PointerEvent) => {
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
            });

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

            content.addEventListener("pointerup", endDrag);
            content.addEventListener("pointercancel", endDrag);

            viewport.addEventListener("keydown", (event: KeyboardEvent) => {
                if (event.key === "ArrowRight") {
                    event.preventDefault();
                    nextSlide();
                } else if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    previousSlide();
                }
            });

            if (previous) previous.addEventListener("click", previousSlide);
            if (next) next.addEventListener("click", nextSlide);

            const api: CarouselAPI = {
                element: host,
                next: nextSlide,
                prev: previousSlide,
                goTo,
                getIndex: () => state.index,
                getCount: () => items.length,
            };
            instances.add({
                host,
                onResize: () => {
                    applySizing();
                    state.index = Math.min(state.index, getMaxIndex());
                    render();
                },
            });
            host._carousel = api;
            render();
        });
    }

    (window as unknown as CarouselWindow).Carousel = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
