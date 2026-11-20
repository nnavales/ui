(() => {
    function init(root = document) {
        root.querySelectorAll(".accordion").forEach((accordion) => {
            if (accordion.dataset.accordionReady) return;
            accordion.dataset.accordionReady = "true";

            const multiple = accordion.hasAttribute("data-multiple");
            const items = Array.from(accordion.querySelectorAll(".accordion-item"));

            const setOpen = (item, open) => {
                const content = item.querySelector(".accordion-content");
                const trigger = item.querySelector(".accordion-trigger");
                if (!content) return;

                const clearPending = () => {
                    if (content._accordionDone) {
                        content.removeEventListener("transitionend", content._accordionDone);
                        content._accordionDone = null;
                    }
                };

                if (open) {
                    clearPending();
                    item.setAttribute("data-open", "");
                    content.style.height = `${content.scrollHeight}px`;
                    const done = (event) => {
                        if (event.propertyName !== "height") return;
                        clearPending();
                        content.style.height = "auto";
                    };
                    content._accordionDone = done;
                    content.addEventListener("transitionend", done);
                } else {
                    clearPending();
                    if (content.style.height === "auto") {
                        content.style.height = `${content.scrollHeight}px`;
                        void content.offsetHeight;
                    }
                    content.style.height = "0px";
                    item.removeAttribute("data-open");
                }

                if (trigger) trigger.setAttribute("aria-expanded", String(open));
            };

            items.forEach((item) => {
                const trigger = item.querySelector(".accordion-trigger");
                const content = item.querySelector(".accordion-content");
                if (!trigger) return;

                const disabled = item.hasAttribute("data-disabled") || trigger.disabled;
                trigger.setAttribute("aria-expanded", String(item.hasAttribute("data-open")));

                if (item.hasAttribute("data-open") && content) content.style.height = "auto";

                if (disabled) {
                    item.setAttribute("data-disabled", "");
                    trigger.disabled = true;
                    trigger.setAttribute("aria-disabled", "true");
                    return;
                }

                trigger.addEventListener("click", () => {
                    const open = !item.hasAttribute("data-open");

                    if (open && !multiple) {
                        items.forEach((other) => {
                            if (other !== item) setOpen(other, false);
                        });
                    }

                    setOpen(item, open);
                    accordion.dispatchEvent(
                        new CustomEvent("accordionchange", {
                            detail: { item, open },
                            bubbles: true,
                        })
                    );
                });
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
