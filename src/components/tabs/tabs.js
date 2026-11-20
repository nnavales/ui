(() => {
    function init(root = document) {
        root.querySelectorAll(".tabs").forEach((tabs) => {
            if (tabs.dataset.tabsReady) return;
            tabs.dataset.tabsReady = "true";

            const list = tabs.querySelector(".tabs-list");
            const triggers = Array.from(tabs.querySelectorAll(".tabs-trigger"));
            const panels = Array.from(tabs.querySelectorAll(".tabs-content"));

            const activate = (value) => {
                triggers.forEach((trigger) => {
                    const active = trigger.dataset.value === value;
                    if (active) trigger.setAttribute("data-active", "");
                    else trigger.removeAttribute("data-active");
                    trigger.setAttribute("aria-selected", String(active));
                    trigger.tabIndex = active ? 0 : -1;
                });

                panels.forEach((panel) => {
                    if (panel.dataset.value === value) panel.setAttribute("data-active", "");
                    else panel.removeAttribute("data-active");
                });

                tabs.dispatchEvent(
                    new CustomEvent("tabschange", { detail: { value }, bubbles: true })
                );
            };

            list.setAttribute("role", "tablist");
            triggers.forEach((trigger) => {
                trigger.setAttribute("role", "tab");
                trigger.addEventListener("click", () => {
                    if (!trigger.disabled) activate(trigger.dataset.value);
                });
            });
            panels.forEach((panel) => panel.setAttribute("role", "tabpanel"));

            list.addEventListener("keydown", (event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" &&
                    event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

                event.preventDefault();
                const available = triggers.filter((trigger) => !trigger.disabled);
                if (!available.length) return;

                const current = available.findIndex((trigger) => trigger.hasAttribute("data-active"));
                const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                const next = (current + step + available.length) % available.length;

                activate(available[next].dataset.value);
                available[next].focus();
            });

            const initial = triggers.find((trigger) => trigger.hasAttribute("data-active"));
            activate(initial ? initial.dataset.value : (triggers[0] && triggers[0].dataset.value));
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
