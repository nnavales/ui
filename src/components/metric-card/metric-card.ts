(() => {
    "use strict";

    type MetricCard = HTMLElement & {
        dataset: DOMStringMap & { metricCardReady?: string };
    };

    type RootWithMatches = ParentNode & {
        matches?: (selector: string) => boolean;
    };

    type MetricCardAPI = {
        init(root?: ParentNode): number;
    };

    const findAll = (root: RootWithMatches, selector: string): Element[] => {
        const found: Element[] = root.matches && root.matches(selector)
            ? [root as unknown as Element]
            : [];
        if (root.querySelectorAll) {
            found.push(...root.querySelectorAll(selector));
        }
        return found;
    };

    // Delegated so cards inserted after initialization still respond to clicks.
    document.addEventListener("click", (event) => {
        const card = (event.target as Element).closest<MetricCard>(".metric-card");
        if (!card) return;

        const button = (event.target as Element).closest<HTMLElement>(".metric-card-action");
        if (button) {
            card.dispatchEvent(new CustomEvent("metriccardaction", {
                bubbles: true,
                detail: { action: button.dataset.action || "", button, card },
            }));
            return;
        }
        if (card.hasAttribute("data-clickable") &&
            !(event.target as Element).closest("button, a, input, select, textarea")) {
            card.dispatchEvent(new CustomEvent("metriccardactivate", {
                bubbles: true,
                detail: { card },
            }));
        }
    });

    function init(root: ParentNode = document): number {
        const cards = findAll(root as RootWithMatches, ".metric-card");

        cards.forEach((node) => {
            const card = node as MetricCard;
            if (card.dataset.metricCardReady) return;
            card.dataset.metricCardReady = "true";

            if (card.hasAttribute("data-clickable")) {
                card.setAttribute("role", "button");
                card.tabIndex = 0;
                if (!card.hasAttribute("aria-label")) {
                    const title = card.querySelector<HTMLElement>(".metric-card-title, .card-title");
                    if (title) card.setAttribute("aria-label", (title.textContent as string).trim());
                }
            }

            const fire = (name: string, detail: unknown): void => {
                card.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
            };

            card.addEventListener("keydown", (event) => {
                if (!card.hasAttribute("data-clickable")) return;
                if (event.key !== "Enter" && event.key !== " ") return;
                if (event.target !== card) return;
                event.preventDefault();
                fire("metriccardactivate", { card });
            });
        });

        return cards.length;
    }

    (window as unknown as Window & { MetricCard: MetricCardAPI }).MetricCard = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
