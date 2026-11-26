type TabsRoot = HTMLElement & {
    dataset: DOMStringMap & { tabsReady?: string; label?: string };
};

type TabTrigger = HTMLButtonElement & {
    dataset: DOMStringMap & { value?: string };
};

type TabsAPI = {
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

    let uid: number = 0;

    function init(root: ParentNode = document): void {
        findAll(root, ".tabs").forEach((node) => {
            const tabs = node as TabsRoot;
            if (tabs.dataset.tabsReady) return;
            tabs.dataset.tabsReady = "true";

            const list = tabs.querySelector<HTMLElement>(".tabs-list");
            const triggers: TabTrigger[] = Array.from(tabs.querySelectorAll<HTMLButtonElement>(".tabs-trigger"));
            const panels = Array.from(tabs.querySelectorAll<HTMLElement>(".tabs-content"));

            const activate = (value: string | undefined, emitEvent: boolean = true): void => {
                triggers.forEach((trigger) => {
                    const active = trigger.dataset.value === value;
                    if (active) trigger.setAttribute("data-active", "");
                    else trigger.removeAttribute("data-active");
                    trigger.setAttribute("aria-selected", String(active));
                    trigger.tabIndex = active ? 0 : -1;
                });

                panels.forEach((panel) => {
                    if (panel.dataset.value === value) {
                        panel.setAttribute("data-active", "");
                        panel.tabIndex = 0;
                    } else {
                        panel.removeAttribute("data-active");
                        panel.tabIndex = -1;
                    }
                });

                if (emitEvent) {
                    tabs.dispatchEvent(
                        new CustomEvent("tabschange", { detail: { value }, bubbles: true })
                    );
                }
            };

            if (list) {
                list.setAttribute("role", "tablist");
                const label = list.getAttribute("aria-label") || list.dataset.label ||
                    tabs.getAttribute("aria-label") || tabs.dataset.label || "Tabs";
                list.setAttribute("aria-label", label);
            }
            const uidPrefix = `tabs-${++uid}`;
            triggers.forEach((trigger, index) => {
                trigger.setAttribute("role", "tab");
                if (!trigger.id) trigger.id = `${uidPrefix}-tab-${index}`;
                const panel = panels.find((entry) => entry.dataset.value === trigger.dataset.value);
                if (panel) {
                    if (!panel.id) panel.id = `${uidPrefix}-panel-${index}`;
                    trigger.setAttribute("aria-controls", panel.id);
                }
                trigger.addEventListener("click", () => {
                    if (!trigger.disabled) activate(trigger.dataset.value);
                });
            });
            panels.forEach((panel) => {
                panel.setAttribute("role", "tabpanel");
                const trigger = triggers.find((entry) => entry.dataset.value === panel.dataset.value);
                if (trigger) panel.setAttribute("aria-labelledby", trigger.id);
            });

            list?.addEventListener("keydown", (event: KeyboardEvent) => {
                const isArrow = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key);
                if (!isArrow && event.key !== "Home" && event.key !== "End") return;

                event.preventDefault();
                const available = triggers.filter((trigger) => !trigger.disabled);
                if (!available.length) return;

                const current = available.findIndex((trigger) => trigger.hasAttribute("data-active"));
                let next: number;
                if (event.key === "Home") next = 0;
                else if (event.key === "End") next = available.length - 1;
                else {
                    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                    next = (current + step + available.length) % available.length;
                }

                activate(available[next].dataset.value);
                available[next].focus();
            });

            const initial = triggers.find((trigger) => trigger.hasAttribute("data-active"));
            activate(initial ? initial.dataset.value : (triggers[0] && triggers[0].dataset.value), false);
        });
    }

    (window as unknown as Window & { Tabs: TabsAPI }).Tabs = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
