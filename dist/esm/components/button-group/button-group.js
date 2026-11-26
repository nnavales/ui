"use strict";
(() => {
    const findAll = (root, selector) => {
        const self = root.matches?.(selector) ? [root] : [];
        return [...self, ...root.querySelectorAll(selector)];
    };
    function init(root = document) {
        findAll(root, ".btn-group").forEach((node) => {
            const group = node;
            if (group.dataset.buttonGroupReady)
                return;
            group.dataset.buttonGroupReady = "true";
            const toggles = Array.from(group.querySelectorAll(".btn[aria-pressed]"));
            if (!toggles.length)
                return;
            toggles.forEach((button) => {
                button.addEventListener("click", () => {
                    if (button.getAttribute("aria-pressed") === "true")
                        return;
                    toggles.forEach((other) => {
                        other.setAttribute("aria-pressed", String(other === button));
                    });
                    group.dispatchEvent(new CustomEvent("buttongroupchange", {
                        detail: { value: button, text: button.dataset.value || (button.textContent ?? "").trim(), button },
                        bubbles: true,
                    }));
                });
            });
        });
    }
    window.ButtonGroup = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
