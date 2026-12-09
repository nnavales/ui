import { createComponent, type ComponentController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";

export type MetricCardController = ComponentController;

export type MetricCardActionDetail = {
  source: "card" | "action";
  action: string;
  button: HTMLElement | null;
  card: HTMLElement;
};

function isClickable(card: HTMLElement): boolean {
 return card.hasAttribute("data-action");
}

function mount(card: HTMLElement): MetricCardController {
 if (isClickable(card)) {
 card.setAttribute("role", "button");
 card.tabIndex = 0;
 if (!card.hasAttribute("aria-label")) {
 const title = card.querySelector<HTMLElement>(".metric-card-title");
 if (title) card.setAttribute("aria-label", (title.textContent ?? "").trim());
 }
 }

 const onKeyDown = (event: KeyboardEvent): void => {
 if (!isClickable(card)) return;
 if (event.key !== "Enter" && event.key !== " ") return;
 if (event.target !== card) return;
 event.preventDefault();
 emit<MetricCardActionDetail>(card, "metriccardaction", { source: "card", action: "", button: null, card });
 };

 const onClick = (event: MouseEvent): void => {
 const target = event.target;
 if (!(target instanceof Element)) return;
 if (target.closest(".metric-card") !== card) return;

 const button = target.closest<HTMLElement>("[data-action]");
 if (button && card.contains(button)) {
 emit<MetricCardActionDetail>(card, "metriccardaction", { source: "action", action: button.dataset.action || "", button, card });
 return;
 }
 if (isClickable(card) &&
 !target.closest("button, a, input, select, textarea, [data-action]")) {
 emit<MetricCardActionDetail>(card, "metriccardaction", { source: "card", action: card.dataset.action || "", button: null, card });
 }
 };

 card.addEventListener("keydown", onKeyDown);
 card.addEventListener("click", onClick);

 return {
 destroy(): void {
 card.removeEventListener("keydown", onKeyDown);
 card.removeEventListener("click", onClick);
 },
 };
}

export const MetricCard = createComponent<HTMLElement, MetricCardController>(".metric-card", mount);
