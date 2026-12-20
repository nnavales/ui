import { createComponent, type ComponentController } from "../../internal/component.js";

export type MetricCardController = ComponentController;

function mount(_card: HTMLElement): MetricCardController {
 return {
 destroy(): void {},
 };
}

export const MetricCard = createComponent<HTMLElement, MetricCardController>(".metric-card", mount);
