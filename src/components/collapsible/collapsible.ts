interface CollapsibleController {
    setOpen(open: boolean): void;
    toggle(): void;
}

type CollapsibleWrapper = HTMLElement & CollapsibleController & {
    dataset: DOMStringMap & { collapsibleReady?: string };
};

type CollapsibleAPI = {
    init(root?: ParentNode): void;
};

(() => {
    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    function init(root: ParentNode = document): void {
        findAll(root, ".collapsible").forEach((node) => {
            const collapsible = node as CollapsibleWrapper;
            if (collapsible.dataset.collapsibleReady) return;
            collapsible.dataset.collapsibleReady = "true";

            const trigger = collapsible.querySelector<HTMLElement>(".collapsible-trigger");
            if (!trigger) return;

            const isOpen = (): boolean => collapsible.hasAttribute("data-open");

            const setOpen = (open: boolean): void => {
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
            const content = collapsible.querySelector<HTMLElement>(".collapsible-content");
            if (content) {
                const id = ++uid;
                if (!trigger.id) trigger.id = `collapsible-trigger-${id}`;
                if (!content.id) content.id = `collapsible-content-${id}`;
                trigger.setAttribute("aria-controls", content.id);
                content.setAttribute("role", "region");
                content.setAttribute("aria-labelledby", trigger.id);
            }
            trigger.addEventListener("click", () => setOpen(!isOpen()));

            collapsible.setOpen = setOpen;
            collapsible.toggle = () => setOpen(!isOpen());
        });
    }

    (window as unknown as Window & { Collapsible: CollapsibleAPI }).Collapsible = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
