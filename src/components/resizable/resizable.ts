(() => {
    type ResizableAPI = {
        init(root?: ParentNode): void;
    };

    type ResizableGroup = HTMLElement & {
        dataset: DOMStringMap & { resizableReady?: string };
    };

    interface HandleMeta {
        handle: HTMLElement;
        beforeIndex: number;
        afterIndex: number;
    }

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    function init(root: ParentNode = document): void {
        findAll(root, ".resizable-group").forEach((element) => {
            const group = element as ResizableGroup;
            // Nested groups are not supported: their panels live inside
            // another group's panel and the two resizers fight for layout.
            if (group.parentElement?.closest(".resizable-group")) return;
            if (group.dataset.resizableReady) return;
            group.dataset.resizableReady = "true";

            const vertical = group.classList.contains("resizable-vertical");
            const children = Array.from(group.children) as HTMLElement[];
            const panels = children.filter((el) => el.classList.contains("resizable-panel"));
            const handles = children.filter((el) => el.classList.contains("resizable-handle"));
            if (!panels.length || !handles.length) return;

            const MIN = 10;
            const sizes = panels.map((panel) => Number(panel.dataset.size) || 100 / panels.length);

            const meta: HandleMeta[] = [];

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
                handle.setAttribute("aria-label", "Resize panels");
                handle.tabIndex = 0;
                handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
                handle.setAttribute("aria-valuemin", String(MIN));
                handle.setAttribute("aria-valuemax", String(100 - MIN));

                let start = 0;
                let startBefore = 0;
                let dragging = false;

                handle.addEventListener("pointerdown", (event) => {
                    start = vertical ? event.clientY : event.clientX;
                    startBefore = sizes[beforeIndex];
                    dragging = true;
                    handle.setAttribute("data-dragging", "");
                    handle.setPointerCapture(event.pointerId);
                    event.preventDefault();
                });

                handle.addEventListener("pointermove", (event) => {
                    if (!dragging) return;
                    const rect = group.getBoundingClientRect();
                    const total = vertical ? rect.height : rect.width;
                    const current = vertical ? event.clientY : event.clientX;
                    const delta = ((current - start) / total) * 100;
                    resize(beforeIndex, afterIndex, startBefore + delta);
                });

                handle.addEventListener("keydown", (event) => {
                    const step = event.shiftKey ? 10 : 2;
                    const decrease = event.key === "ArrowLeft" || event.key === "ArrowUp";
                    const increase = event.key === "ArrowRight" || event.key === "ArrowDown";
                    if (!decrease && !increase) return;
                    event.preventDefault();
                    resize(beforeIndex, afterIndex,
                        sizes[beforeIndex] + (increase ? step : -step));
                });

                const stop = (event: PointerEvent): void => {
                    dragging = false;
                    handle.removeAttribute("data-dragging");
                    if (event?.pointerId != null && handle.hasPointerCapture?.(event.pointerId)) {
                        handle.releasePointerCapture(event.pointerId);
                    }
                };
                handle.addEventListener("pointerup", stop);
                handle.addEventListener("pointercancel", stop);
            });

            apply();
        });
    }

    (window as unknown as Window & { Resizable: ResizableAPI }).Resizable = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
