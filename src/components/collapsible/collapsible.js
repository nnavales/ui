(() => {
    function init(root = document) {
        root.querySelectorAll(".collapsible").forEach((collapsible) => {
            if (collapsible.dataset.collapsibleReady) return;
            collapsible.dataset.collapsibleReady = "true";

            const trigger = collapsible.querySelector(".collapsible-trigger");
            if (!trigger) return;

            const isOpen = () => collapsible.hasAttribute("data-open");

            const setOpen = (open) => {
                if (open === isOpen()) return;
                if (open) collapsible.setAttribute("data-open", "");
                else collapsible.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", String(open));
                collapsible.dispatchEvent(
                    new CustomEvent("collapsiblechange", {
                        detail: { open },
                        bubbles: true,
                    })
                );
            };

            trigger.setAttribute("aria-expanded", String(isOpen()));
            trigger.addEventListener("click", () => setOpen(!isOpen()));

            collapsible.setOpen = setOpen;
            collapsible.toggle = () => setOpen(!isOpen());
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
