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

const isMobile = (): boolean => window.matchMedia("(max-width: 800px)").matches;

export const Sidebar: ComponentApi<HTMLElement, SidebarController> = createComponent(".sidebar", (root) => {
  const cleanups = Array.from(root.querySelectorAll<HTMLElement>(".sidebar-group"))
    .map(mountGroup)
    .filter((fn): fn is () => void => fn !== null);

  let toggle = root.querySelector<HTMLButtonElement>("[data-sidebar-toggle]");
  if (!toggle) {
    const header = root.querySelector<HTMLElement>(".sidebar-header");
    if (header) {
      toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "btn btn-icon btn-ghost";
      toggle.setAttribute("data-sidebar-toggle", "");
      toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path></svg>';
      header.append(toggle);
    }
  }
  if (toggle) {
    const sync = (): void => {
      const expanded = isMobile()
        ? document.body.hasAttribute("data-sidebar-open")
        : !document.body.hasAttribute("data-sidebar-collapsed");
      toggle!.setAttribute("aria-expanded", String(expanded));
      toggle!.setAttribute("aria-label", expanded ? "Collapse sidebar" : "Expand sidebar");
    };
    const onClick = (): void => {
      if (isMobile()) document.body.toggleAttribute("data-sidebar-open");
      else document.body.toggleAttribute("data-sidebar-collapsed");
      sync();
    };
    toggle.addEventListener("click", onClick);
    sync();
    cleanups.push(() => toggle!.removeEventListener("click", onClick));
  }

  return {
    destroy(): void {
      cleanups.forEach((fn) => fn());
    },
  };
});
