import { createComponent, type ComponentApi } from "../../internal/component.js";

export type HeaderController = { destroy(): void };

export type HeaderApi = ComponentApi<HTMLElement, HeaderController> & {
  create(): HTMLElement;
};

/** Site header bar with logo, navigation groups, and actions. */
const component = createComponent<HTMLElement, HeaderController>(".header", () => {
  return { destroy() {} };
});

const create = (): HTMLElement => {
  const el = document.createElement("header");
  el.className = "header";
  return el;
};

export const Header: HeaderApi = { ...component, create };
