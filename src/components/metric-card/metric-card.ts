import { emit, initOnce } from "../../internal/dom.js";
type MetricCard = HTMLElement & {
 dataset: DOMStringMap & { metricCardReady?: string };
};

type MetricCardAPI = {
 init(root?: ParentNode): number;
};


// Delegated so cards inserted after initialization still respond to clicks.
document.addEventListener("click", (event) => {
 const card = (event.target as Element).closest<MetricCard>(".metric-card");
 if (!card) return;

 const button = (event.target as Element).closest<HTMLElement>(".metric-card-action");
 if (button) {
 emit(card, "metriccardaction", { action: button.dataset.action || "", button, card });
 return;
 }
 if (card.hasAttribute("data-clickable") &&
 !(event.target as Element).closest("button, a, input, select, textarea")) {
 emit(card, "metriccardactivate", { card });
 }
});

function init(root: ParentNode = document): number {
 const cards = initOnce<MetricCard>(root, ".metric-card", "metricCardReady", (card) => {
 if (card.hasAttribute("data-clickable")) {
 card.setAttribute("role", "button");
 card.tabIndex = 0;
 if (!card.hasAttribute("aria-label")) {
 const title = card.querySelector<HTMLElement>(".metric-card-title, .card-title");
 if (title) card.setAttribute("aria-label", (title.textContent as string).trim());
 }
 }

 const fire = (name: string, detail: unknown): void => {
 emit(card, name, detail);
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

export const MetricCard = { init };
