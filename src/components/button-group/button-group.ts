type ButtonGroup = HTMLElement & {
    dataset: DOMStringMap & { buttonGroupReady?: string };
};

type ButtonToggle = HTMLElement & {
    dataset: DOMStringMap & { value?: string };
};

type ButtonGroupAPI = {
    init(root?: ParentNode): void;
};

(() => {
    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => {
        const self = root.matches?.(selector) ? [root as unknown as Element] : [];
        return [...self, ...root.querySelectorAll(selector)];
    };

    function init(root: ParentNode = document): void {
        findAll(root, ".btn-group").forEach((node) => {
            const group = node as ButtonGroup;
            if (group.dataset.buttonGroupReady) return;
            group.dataset.buttonGroupReady = "true";

            const toggles = Array.from(group.querySelectorAll<ButtonToggle>(".btn[aria-pressed]"));
            if (!toggles.length) return;

            toggles.forEach((button) => {
                button.addEventListener("click", () => {
                    if (button.getAttribute("aria-pressed") === "true") return;

                    toggles.forEach((other) => {
                        other.setAttribute("aria-pressed", String(other === button));
                    });
                    group.dispatchEvent(
                        new CustomEvent("buttongroupchange", {
                            detail: { value: button, text: button.dataset.value || (button.textContent ?? "").trim(), button },
                            bubbles: true,
                        })
                    );
                });
            });
        });
    }

    (window as unknown as Window & { ButtonGroup: ButtonGroupAPI }).ButtonGroup = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
