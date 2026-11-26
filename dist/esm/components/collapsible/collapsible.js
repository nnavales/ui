"use strict";
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];
    let uid = 0;
    function init(root = document) {
        findAll(root, ".collapsible").forEach((node) => {
            const collapsible = node;
            if (collapsible.dataset.collapsibleReady)
                return;
            collapsible.dataset.collapsibleReady = "true";
            const trigger = collapsible.querySelector(".collapsible-trigger");
            if (!trigger)
                return;
            const isOpen = () => collapsible.hasAttribute("data-open");
            const setOpen = (open) => {
                if (open === isOpen())
                    return;
                if (open)
                    collapsible.setAttribute("data-open", "");
                else
                    collapsible.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", String(open));
                collapsible.dispatchEvent(new CustomEvent("collapsiblechange", {
                    detail: { open },
                    bubbles: true,
                }));
            };
            trigger.setAttribute("aria-expanded", String(isOpen()));
            const content = collapsible.querySelector(".collapsible-content");
            if (content) {
                const id = ++uid;
                if (!trigger.id)
                    trigger.id = `collapsible-trigger-${id}`;
                if (!content.id)
                    content.id = `collapsible-content-${id}`;
                trigger.setAttribute("aria-controls", content.id);
                content.setAttribute("role", "region");
                content.setAttribute("aria-labelledby", trigger.id);
            }
            trigger.addEventListener("click", () => setOpen(!isOpen()));
            collapsible.setOpen = setOpen;
            collapsible.toggle = () => setOpen(!isOpen());
        });
    }
    window.Collapsible = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
