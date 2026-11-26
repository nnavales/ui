(() => {
    type AccordionContent = HTMLElement & {
        _accordionDone?: ((event: TransitionEvent) => void) | null;
    };

    type AccordionRoot = HTMLElement & {
        dataset: DOMStringMap & { accordionReady?: string };
    };

    type AccordionAPI = {
        init(root?: ParentNode): void;
    };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const reduceMotion = (): boolean =>
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let uid = 0;

    function init(root: ParentNode = document): void {
        findAll(root, ".accordion").forEach((node) => {
            const accordion = node as AccordionRoot;
            if (accordion.dataset.accordionReady) return;
            accordion.dataset.accordionReady = "true";

            const multiple = accordion.hasAttribute("data-multiple");
            const items = Array.from(accordion.querySelectorAll(".accordion-item"));

            const setOpen = (item: Element, open: boolean): void => {
                const content = item.querySelector<AccordionContent>(".accordion-content");
                const trigger = item.querySelector<HTMLButtonElement>(".accordion-trigger");
                if (!content) return;

                const clearPending = (): void => {
                    if (content._accordionDone) {
                        content.removeEventListener("transitionend", content._accordionDone);
                        content._accordionDone = null;
                    }
                };

                if (open) {
                    clearPending();
                    item.setAttribute("data-open", "");
                    content.inert = false;
                    content.removeAttribute("aria-hidden");
                    if (reduceMotion()) {
                        content.style.height = "auto";
                    } else {
                        content.style.height = `${content.scrollHeight}px`;
                        const done = (event: TransitionEvent): void => {
                            if (event.propertyName !== "height") return;
                            clearPending();
                            content.style.height = "auto";
                        };
                        content._accordionDone = done;
                        content.addEventListener("transitionend", done);
                    }
                } else {
                    clearPending();
                    if (content.style.height === "auto") {
                        content.style.height = `${content.scrollHeight}px`;
                        void content.offsetHeight;
                    }
                    content.style.height = "0px";
                    content.inert = true;
                    content.setAttribute("aria-hidden", "true");
                    item.removeAttribute("data-open");
                }

                if (trigger) trigger.setAttribute("aria-expanded", String(open));
            };

            items.forEach((item) => {
                const trigger = item.querySelector<HTMLButtonElement>(".accordion-trigger");
                const content = item.querySelector<HTMLElement>(".accordion-content");
                if (!trigger) return;

                const disabled = item.hasAttribute("data-disabled") || trigger.disabled;
                const open = item.hasAttribute("data-open");
                trigger.setAttribute("aria-expanded", String(open));

                if (content) {
                    const id = ++uid;
                    if (!trigger.id) trigger.id = `accordion-trigger-${id}`;
                    if (!content.id) content.id = `accordion-content-${id}`;
                    trigger.setAttribute("aria-controls", content.id);
                    content.setAttribute("role", "region");
                    content.setAttribute("aria-labelledby", trigger.id);
                    content.inert = !open;
                    if (!open) content.setAttribute("aria-hidden", "true");
                    if (open) content.style.height = "auto";
                }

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

    (window as unknown as Window & { Accordion: AccordionAPI }).Accordion = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
