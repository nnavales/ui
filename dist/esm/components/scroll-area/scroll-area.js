"use strict";
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];
    // One scrollbar implementation for the whole library. `.scroll-area`
    // hosts keep their small controller (aria, data-scrollable, update/destroy)
    // but the bar itself is always SimpleBar's.
    // Fixed/absolute overlay panels are excluded: SimpleBar's wrapper
    // (height: 100%) collapses their auto-sized content. They use the shared
    // native scrollbar styling instead.
    const SIMPLEBAR_SELECTORS = [
        ".scroll-area", ".sheet", ".sidebar-nav", ".code-block-content",
        ".table", ".attachment-group", ".resizable-panel",
        ".resizable-group .resizable-group",
    ].join(",");
    const initSimpleBars = (root) => {
        const SimpleBar = window.SimpleBar;
        if (!SimpleBar)
            return;
        findAll(root, SIMPLEBAR_SELECTORS).forEach((node) => {
            const el = node;
            if (el.dataset.simplebar)
                return;
            const isScrollArea = el.classList.contains("scroll-area");
            const horizontal = isScrollArea && el.dataset.orientation === "horizontal";
            const instance = new SimpleBar(el, {
                autoHide: false,
                forceVisible: horizontal ? "x" : "y",
            });
            if (!isScrollArea)
                return;
            el.dataset.scrollReady = "true";
            const viewport = instance.getScrollElement();
            viewport.tabIndex = 0;
            viewport.setAttribute("role", "region");
            viewport.setAttribute("aria-label", el.getAttribute("aria-label") || el.dataset.label || "Scrollable content");
            const update = () => {
                const max = horizontal
                    ? viewport.scrollWidth - viewport.clientWidth
                    : viewport.scrollHeight - viewport.clientHeight;
                el.dataset.scrollable = String(max > 0);
            };
            viewport.addEventListener("scroll", update, { passive: true });
            const observer = new ResizeObserver(update);
            observer.observe(viewport);
            let alive = true;
            el._scrollArea = {
                update() {
                    instance.recalculate();
                    update();
                },
                destroy() {
                    // Keep the API in place after teardown so repeated calls via
                    // host._scrollArea.destroy() are harmless no-ops.
                    if (!alive)
                        return;
                    alive = false;
                    observer.disconnect();
                    viewport.removeEventListener("scroll", update);
                    instance.unMount();
                    delete el.dataset.scrollReady;
                    delete el._scrollArea;
                },
            };
            update();
        });
    };
    function init(root = document) {
        initSimpleBars(root);
    }
    window.ScrollArea = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
