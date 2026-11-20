(() => {
    "use strict";

    const ICONS = {
        previous:
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
        next:
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    };

    function init(root = document) {
        root.querySelectorAll("[data-carousel]").forEach((host) => {
            if (host._carousel) return;

            const viewport = host.querySelector("[data-carousel-viewport]");
            const content = host.querySelector("[data-carousel-content]");
            const items = Array.from(host.querySelectorAll("[data-carousel-item]"));
            if (!viewport || !content || !items.length) return;

            const previous = host.querySelector("[data-carousel-prev]");
            const next = host.querySelector("[data-carousel-next]");
            const dotsSlot = host.querySelector("[data-carousel-dots]");
            const fixedPerView = host.dataset.perView
                ? Math.max(1, Number(host.dataset.perView) || 1)
                : null;
            const spacing = Math.max(0, Number(host.dataset.spacing) || 0);

            if (fixedPerView) {
                content.style.setProperty("--carousel-basis", `${100 / fixedPerView}%`);
            }
            content.style.setProperty("--carousel-spacing", `${spacing}px`);
            viewport.tabIndex = 0;

            if (previous && !previous.innerHTML.trim()) previous.innerHTML = ICONS.previous;
            if (next && !next.innerHTML.trim()) next.innerHTML = ICONS.next;

            const state = {
                index: 0,
                base: 0,
                dragging: false,
                pointerId: null,
                startX: 0,
                startY: 0,
                axis: null,
            };

            let dots = [];
            let dotCount = -1;

            function stepWidth() {
                return items[0].getBoundingClientRect().width;
            }

            function getMaxIndex() {
                const visible = fixedPerView || Math.max(
                    1,
                    Math.round(viewport.clientWidth / stepWidth())
                );
                return Math.max(0, items.length - visible);
            }

            function buildDots() {
                if (!dotsSlot) return;
                const count = getMaxIndex() + 1;
                if (count === dotCount) return;
                dotCount = count;
                dotsSlot.innerHTML = Array.from({ length: count }, (_, index) =>
                    `<button class="carousel-dot" type="button" data-carousel-goto="${index}" aria-label="Go to slide ${index + 1}"></button>`
                ).join("");
                dots = Array.from(dotsSlot.querySelectorAll("[data-carousel-goto]"));
            }

            if (dotsSlot) {
                buildDots();
                dotsSlot.addEventListener("click", (event) => {
                    const dot = event.target.closest("[data-carousel-goto]");
                    if (dot) goTo(Number(dot.dataset.carouselGoto));
                });
            }

            function translate(position) {
                content.style.transform = `translate3d(${position}px, 0, 0)`;
            }

            function render() {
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
            }

            function goTo(index) {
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
            }

            function nextSlide() {
                goTo(state.index + 1);
            }

            function previousSlide() {
                goTo(state.index - 1);
            }

            content.addEventListener("pointerdown", (event) => {
                if (event.pointerType === "mouse" && event.button !== 0) return;
                state.dragging = true;
                state.pointerId = event.pointerId;
                state.startX = event.clientX;
                state.startY = event.clientY;
                state.axis = null;
                state.base = -state.index * stepWidth();
            });

            content.addEventListener("pointermove", (event) => {
                if (!state.dragging || event.pointerId !== state.pointerId) return;
                const dx = event.clientX - state.startX;
                const dy = event.clientY - state.startY;

                if (!state.axis) {
                    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
                    state.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
                    if (state.axis === "x") {
                        content.setAttribute("data-dragging", "");
                        try {
                            content.setPointerCapture(event.pointerId);
                        } catch (_) {
                            
                        }
                    }
                }
                if (state.axis !== "x") return;

                event.preventDefault();
                let offset = dx;
                if ((state.index === 0 && offset > 0) || (state.index === getMaxIndex() && offset < 0)) {
                    offset *= 0.35;
                }
                translate(state.base + offset);
            });

            function endDrag(event) {
                if (!state.dragging) return;
                state.dragging = false;
                content.removeAttribute("data-dragging");
                if (state.axis === "x") {
                    const dx = event.clientX - state.startX;
                    const threshold = Math.min(80, stepWidth() * 0.2);
                    if (dx < -threshold) nextSlide();
                    else if (dx > threshold) previousSlide();
                    else render();
                }
                state.axis = null;
                state.pointerId = null;
            }

            content.addEventListener("pointerup", endDrag);
            content.addEventListener("pointercancel", endDrag);

            viewport.addEventListener("keydown", (event) => {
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
            window.addEventListener("resize", () => {
                if (!host.isConnected) return;
                state.index = Math.min(state.index, getMaxIndex());
                render();
            });

            const api = {
                element: host,
                next: nextSlide,
                prev: previousSlide,
                goTo,
                getIndex: () => state.index,
                getCount: () => items.length,
            };
            host._carousel = api;
            render();
        });
    }

    window.Carousel = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
