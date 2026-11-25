(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const MIN_THUMB_PX = 24;

    function init(root = document) {
        findAll(root, ".scroll-area").forEach((area) => {
            if (area.dataset.scrollReady) return;
            area.dataset.scrollReady = "true";

            const horizontal = area.dataset.orientation === "horizontal";

            const viewport = document.createElement("div");
            viewport.className = "scroll-area-viewport";
            viewport.tabIndex = 0;
            viewport.setAttribute("role", "region");
            viewport.setAttribute(
                "aria-label",
                area.getAttribute("aria-label") || area.dataset.label || "Scrollable content"
            );
            while (area.firstChild) viewport.appendChild(area.firstChild);
            area.appendChild(viewport);

            const bar = document.createElement("div");
            bar.className = "scroll-area-bar";
            const thumb = document.createElement("div");
            thumb.className = "scroll-area-thumb";
            thumb.setAttribute("aria-hidden", "true");
            bar.appendChild(thumb);
            area.appendChild(bar);

            let dragging = false;
            let grabOffset = 0;

            const size = () => (horizontal ? viewport.clientWidth : viewport.clientHeight);
            const total = () => (horizontal ? viewport.scrollWidth : viewport.scrollHeight);
            const trackSize = () => (horizontal ? bar.clientWidth : bar.clientHeight);
            const position = () => (horizontal ? viewport.scrollLeft : viewport.scrollTop);
            const setPosition = (value) => {
                if (horizontal) viewport.scrollLeft = value;
                else viewport.scrollTop = value;
            };

            const update = () => {
                const track = trackSize();
                const thumbSize = Math.max(MIN_THUMB_PX, total() > 0 ? (size() / total()) * track : track);
                const maxThumb = Math.max(0, track - thumbSize);
                const maxScroll = Math.max(0, total() - size());
                const pos = maxScroll > 0 ? (position() / maxScroll) * maxThumb : 0;
                area.dataset.scrollable = String(maxScroll > 0);

                if (horizontal) {
                    thumb.style.width = `${thumbSize}px`;
                    thumb.style.transform = `translateX(${pos}px)`;
                } else {
                    thumb.style.height = `${thumbSize}px`;
                    thumb.style.transform = `translateY(${pos}px)`;
                }
            };

            const goTo = (event, offset) => {
                const rect = bar.getBoundingClientRect();
                const thumbSize = horizontal ? thumb.offsetWidth : thumb.offsetHeight;
                const pointer = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
                const max = Math.max(1, (horizontal ? rect.width : rect.height) - thumbSize);
                const ratio = Math.max(0, Math.min(1, (pointer - offset) / max));
                setPosition(ratio * Math.max(0, total() - size()));
            };

            const onThumbDown = (event) => {
                dragging = true;
                const rect = thumb.getBoundingClientRect();
                grabOffset = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
                thumb.setPointerCapture(event.pointerId);
                event.preventDefault();
            };

            const onThumbMove = (event) => {
                if (dragging) goTo(event, grabOffset);
            };

            const stop = () => {
                dragging = false;
            };

            const onBarDown = (event) => {
                if (event.target === thumb) return;
                const centerOffset = (horizontal ? thumb.offsetWidth : thumb.offsetHeight) / 2;
                goTo(event, centerOffset);
            };

            thumb.addEventListener("pointerdown", onThumbDown);
            thumb.addEventListener("pointermove", onThumbMove);
            thumb.addEventListener("pointerup", stop);
            thumb.addEventListener("pointercancel", stop);
            bar.addEventListener("pointerdown", onBarDown);

            viewport.addEventListener("scroll", update, { passive: true });
            const observer = new ResizeObserver(update);
            observer.observe(viewport);
            let alive = true;
            area._scrollArea = {
                update,
                destroy() {
                    // Keep the API in place after teardown so repeated calls via
                    // host._scrollArea.destroy() are harmless no-ops.
                    if (!alive) return;
                    alive = false;
                    observer.disconnect();
                    viewport.removeEventListener("scroll", update);
                    thumb.removeEventListener("pointerdown", onThumbDown);
                    thumb.removeEventListener("pointermove", onThumbMove);
                    thumb.removeEventListener("pointerup", stop);
                    thumb.removeEventListener("pointercancel", stop);
                    bar.removeEventListener("pointerdown", onBarDown);
                    while (viewport.firstChild) area.appendChild(viewport.firstChild);
                    viewport.remove();
                    bar.remove();
                    delete area.dataset.scrollReady;
                },
            };
            update();
        });
        initSimpleBars(root);
    }

    // Containers that only scroll (no JS reading scrollTop) use SimpleBar as
    // the library-wide default. Containers with their own scroll logic are
    // included too, via the scroll-element helper in their scripts.
    // Fixed/absolute overlay panels are intentionally excluded: SimpleBar's
    // wrapper (height: 100%) collapses their auto-sized content. They use the
    // shared native scrollbar styling instead.
    const SIMPLEBAR_SELECTORS = [
        ".dialog", ".sheet", ".sidebar-nav", ".code-block-content",
        ".table", ".attachment-group", ".resizable-panel",
        ".resizable-group .resizable-group",
    ].join(",");

    const initSimpleBars = (root) => {
        if (!window.SimpleBar) return;
        findAll(root, SIMPLEBAR_SELECTORS).forEach((el) => {
            if (el.dataset.simplebar || el.classList.contains("scroll-area")) return;
            new window.SimpleBar(el, { autoHide: false, forceVisible: "y" });
        });
    };

    window.ScrollArea = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
