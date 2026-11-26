import { findAll } from "../../internal/dom.js";
type ButtonGroup = HTMLElement & {
    dataset: DOMStringMap & { buttonGroupReady?: string };
};

type ButtonToggle = HTMLElement & {
    dataset: DOMStringMap & { value?: string };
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

export const ButtonGroup = { init };
