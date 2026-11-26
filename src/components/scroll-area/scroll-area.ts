(() => {
    type ScrollAreaHandle = {
        update(): void;
        destroy(): void;
    };

    type ScrollAreaHost = HTMLElement & {
        _scrollArea?: ScrollAreaHandle;
    };

    type SimpleBarInstance = {
        getScrollElement(): HTMLElement;
        recalculate(): void;
        unMount(): void;
    };

    type SimpleBarCtor = new (
        element: Element,
        options: { autoHide: boolean; forceVisible: "x" | "y" },
    ) => SimpleBarInstance;

    type ScrollAreaWindowApi = {
        init(root?: ParentNode): void;
    };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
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

    const initSimpleBars = (root: ParentNode): void => {
        const SimpleBar = (window as unknown as { SimpleBar?: SimpleBarCtor }).SimpleBar;
        if (!SimpleBar) return;
        findAll(root, SIMPLEBAR_SELECTORS).forEach((node) => {
            const el = node as ScrollAreaHost;
            if (el.dataset.simplebar) return;

            const isScrollArea = el.classList.contains("scroll-area");
            const horizontal = isScrollArea && el.dataset.orientation === "horizontal";
            const instance = new SimpleBar(el, {
                autoHide: false,
                forceVisible: horizontal ? "x" : "y",
            });
            if (!isScrollArea) return;

            el.dataset.scrollReady = "true";
            const viewport = instance.getScrollElement();
            viewport.tabIndex = 0;
            viewport.setAttribute("role", "region");
            viewport.setAttribute(
                "aria-label",
                el.getAttribute("aria-label") || el.dataset.label || "Scrollable content"
            );

            const update = (): void => {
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
                update(): void {
                    instance.recalculate();
                    update();
                },
                destroy(): void {
                    // Keep the API in place after teardown so repeated calls via
                    // host._scrollArea.destroy() are harmless no-ops.
                    if (!alive) return;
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

    function init(root: ParentNode = document): void {
        initSimpleBars(root);
    }

    (window as unknown as { ScrollArea: ScrollAreaWindowApi }).ScrollArea = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
