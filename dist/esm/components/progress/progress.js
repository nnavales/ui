"use strict";
(() => {
    const findAll = (root, selector) => {
        const self = root.matches?.(selector) ? [root] : [];
        return [...self, ...root.querySelectorAll(selector)];
    };
    function init(root = document) {
        findAll(root, ".progress-wrapper").forEach((node) => {
            const wrapper = node;
            if (wrapper.dataset.progressReady)
                return;
            wrapper.dataset.progressReady = "true";
            const bar = wrapper.querySelector(".progress");
            if (!bar)
                return;
            const output = wrapper.querySelector(".progress-value");
            const max = Number(bar.max) || 100;
            let value = Number(bar.value) || 0;
            const render = () => {
                bar.value = value;
                if (output)
                    output.textContent = `${Math.round((value / max) * 100)}%`;
            };
            wrapper.getValue = () => value;
            wrapper.setValue = (next) => {
                value = Math.max(0, Math.min(max, Number(next) || 0));
                render();
                wrapper.dispatchEvent(new CustomEvent("progresschange", {
                    detail: { value },
                    bubbles: true,
                }));
            };
            render();
        });
    }
    window.Progress = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
