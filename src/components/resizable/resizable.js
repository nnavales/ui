(() => {
    function init(root = document) {
        root.querySelectorAll(".resizable-group").forEach((group) => {
            if (group.dataset.resizableReady) return;
            group.dataset.resizableReady = "true";

            const vertical = group.classList.contains("resizable-vertical");
            const children = Array.from(group.children);
            const panels = children.filter((el) => el.classList.contains("resizable-panel"));
            const handles = children.filter((el) => el.classList.contains("resizable-handle"));
            if (!panels.length || !handles.length) return;

            const MIN = 10;
            const sizes = panels.map((panel) => Number(panel.dataset.size) || 100 / panels.length);

            const apply = () => {
                panels.forEach((panel, index) => {
                    if (vertical) panel.style.height = `${sizes[index]}%`;
                    else panel.style.width = `${sizes[index]}%`;
                });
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

                let start = 0;
                let startBefore = 0;
                let startAfter = 0;

                handle.addEventListener("pointerdown", (event) => {
                    start = vertical ? event.clientY : event.clientX;
                    startBefore = sizes[beforeIndex];
                    startAfter = sizes[afterIndex];
                    handle.setAttribute("data-dragging", "");
                    handle.setPointerCapture(event.pointerId);
                    event.preventDefault();
                });

                handle.addEventListener("pointermove", (event) => {
                    if (!handle.hasAttribute("data-dragging")) return;
                    const rect = group.getBoundingClientRect();
                    const total = vertical ? rect.height : rect.width;
                    const current = vertical ? event.clientY : event.clientX;
                    const delta = ((current - start) / total) * 100;

                    const combined = startBefore + startAfter;
                    let before = startBefore + delta;
                    before = Math.max(MIN, Math.min(combined - MIN, before));

                    sizes[beforeIndex] = before;
                    sizes[afterIndex] = combined - before;
                    apply();
                });

                const stop = () => handle.removeAttribute("data-dragging");
                handle.addEventListener("pointerup", stop);
                handle.addEventListener("pointercancel", stop);
            });

            apply();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
