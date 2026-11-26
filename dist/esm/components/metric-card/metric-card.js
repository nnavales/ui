"use strict";
(() => {
    "use strict";
    const findAll = (root, selector) => {
        const found = root.matches && root.matches(selector)
            ? [root]
            : [];
        if (root.querySelectorAll) {
            found.push(...root.querySelectorAll(selector));
        }
        return found;
    };
    // Delegated so cards inserted after initialization still respond to clicks.
    document.addEventListener("click", (event) => {
        const card = event.target.closest(".metric-card");
        if (!card)
            return;
        const button = event.target.closest(".metric-card-action");
        if (button) {
            card.dispatchEvent(new CustomEvent("metriccardaction", {
                bubbles: true,
                detail: { action: button.dataset.action || "", button, card },
            }));
            return;
        }
        if (card.hasAttribute("data-clickable") &&
            !event.target.closest("button, a, input, select, textarea")) {
            card.dispatchEvent(new CustomEvent("metriccardactivate", {
                bubbles: true,
                detail: { card },
            }));
        }
    });
    function init(root = document) {
        const cards = findAll(root, ".metric-card");
        cards.forEach((node) => {
            const card = node;
            if (card.dataset.metricCardReady)
                return;
            card.dataset.metricCardReady = "true";
            if (card.hasAttribute("data-clickable")) {
                card.setAttribute("role", "button");
                card.tabIndex = 0;
                if (!card.hasAttribute("aria-label")) {
                    const title = card.querySelector(".metric-card-title, .card-title");
                    if (title)
                        card.setAttribute("aria-label", title.textContent.trim());
                }
            }
            const fire = (name, detail) => {
                card.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
            };
            card.addEventListener("keydown", (event) => {
                if (!card.hasAttribute("data-clickable"))
                    return;
                if (event.key !== "Enter" && event.key !== " ")
                    return;
                if (event.target !== card)
                    return;
                event.preventDefault();
                fire("metriccardactivate", { card });
            });
        });
        return cards.length;
    }
    window.MetricCard = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
