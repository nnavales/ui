



(() => {
    "use strict";

    document.addEventListener("click", (event) => {
        const card = event.target.closest(".metric-card");
        if (!card) return;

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
})();
