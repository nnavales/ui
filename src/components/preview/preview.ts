import { createComponent, type ComponentApi, type ComponentController } from "../../internal/component.js";

export type PreviewController = ComponentController;

/**
 * Isolated example frame. The frame always fills its container width
 * and mirrors the host document theme (data-theme on the root
 * element), so theme switching stays in the app shell, not here.
 * The frame document is same-origin srcdoc.
 */
const component = createComponent<HTMLElement, PreviewController>(".preview", (root) => {
  const frame = root.querySelector<HTMLIFrameElement>(".preview-frame");
  if (!frame) return { destroy: (): void => {} };

  const controller = new AbortController();
  const { signal } = controller;

  const applyTheme = (): void => {
    let doc: Document | null = null;
    try {
      doc = frame.contentDocument;
    } catch {
      doc = null;
    }
    const theme = document.documentElement.dataset.theme;
    if (doc && theme) doc.documentElement.dataset.theme = theme;
  };

  applyTheme();
  frame.addEventListener("load", applyTheme, { signal });

  const observer = new MutationObserver(applyTheme);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return {
    destroy: (): void => {
      controller.abort();
      observer.disconnect();
    },
  };
});

export const Preview: ComponentApi<HTMLElement, PreviewController> = component;
