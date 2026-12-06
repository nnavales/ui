import { createComponent, type ComponentApi, type ComponentController } from "../../internal/component.js";

export type SidebarController = ComponentController & {
  destroy(): void;
};

const ensureLabelText = (trigger: HTMLButtonElement): void => {
  if (trigger.querySelector(".sidebar-group-label-text")) return;
  const nodes = Array.from(trigger.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE);
  if (!nodes.length) return;
  const span = document.createElement("span");
  span.className = "sidebar-group-label-text";
  nodes.forEach((n) => span.append(n));
  trigger.prepend(span);
};

const mountGroup = (group: HTMLElement): (() => void) | null => {
  const trigger = group.querySelector<HTMLButtonElement>("button.sidebar-group-label");
  const content = group.querySelector<HTMLElement>(".sidebar-group-content");
  if (!trigger || !content) return null;
  ensureLabelText(trigger);

  const setOpen = (open: boolean): void => {
    group.toggleAttribute("data-open", open);
    trigger.setAttribute("aria-expanded", String(open));
    content.hidden = !open;
  };

  setOpen(trigger.getAttribute("aria-expanded") === "true");

  const onClick = (): void => setOpen(!group.hasAttribute("data-open"));
  trigger.addEventListener("click", onClick);
  return () => trigger.removeEventListener("click", onClick);
};

export const Sidebar: ComponentApi<HTMLElement, SidebarController> = createComponent(".sidebar", (root) => {
  const cleanups = Array.from(root.querySelectorAll<HTMLElement>(".sidebar-group"))
    .map(mountGroup)
    .filter((fn): fn is () => void => fn !== null);

  return {
    destroy(): void {
      cleanups.forEach((fn) => fn());
    },
  };
});
