import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { getPeer } from "../../internal/environments.js";

export type MermaidController = ComponentController & {
  render(): Promise<void>;
  source(): string;
};

type PeleMounted = {
  readonly result: { svg: string } | undefined;
  readonly error: unknown;
  update(text: string): void;
  refresh(): void;
  destroy(): void;
};

interface PeleLike {
  mount(element: HTMLElement, text: string, options?: Record<string, unknown>): PeleMounted;
  render(source: string, options?: Record<string, unknown>): { svg: string };
}

const sourceText = (host: HTMLElement): string => {
  const source = host.querySelector<HTMLElement>(".mermaid-source");
  if (source) return source.textContent ?? "";
  return host.textContent ?? "";
};

function mount(host: HTMLElement): MermaidController {
  const lang = resolveLocale(host).language;
  const pele = getPeer<PeleLike>("pele");
  let destroyed = false;
  let mounted: PeleMounted | null = null;
  let renderPromise: Promise<void> | null = null;

  const renderContainer = host.querySelector<HTMLElement>(".mermaid-render");
  const sourceEl = host.querySelector<HTMLElement>(".mermaid-source");

  const showSource = (message?: string): void => {
    if (host.querySelector(".mermaid-render svg")) return;
    if (!sourceEl) {
      const pre = document.createElement("pre");
      pre.className = "mermaid-source";
      pre.textContent = sourceText(host).trim();
      host.append(pre);
    }
    if (message) {
      const note = document.createElement("p");
      note.className = "mermaid-error";
      note.textContent = message;
      host.append(note);
    }
  };

  const doRender = async (): Promise<void> => {
    if (destroyed) return;
    const text = sourceText(host);
    if (!text.trim()) return;
    if (!pele) {
      showSource(t("mermaid.unavailable", lang));
      return;
    }
    const target = renderContainer ?? (() => {
      const div = document.createElement("div");
      div.className = "mermaid-render";
      host.append(div);
      return div;
    })();
    try {
      if (mounted) {
        mounted.update(text);
      } else {
        mounted = pele.mount(target, text, { links: false, images: false });
      }
      if (destroyed) return;
      if (mounted.error) throw mounted.error;
      host.setAttribute("data-rendered", "true");
      const svgEl = target.querySelector("svg");
      if (svgEl && !svgEl.getAttribute("role")) svgEl.setAttribute("role", "img");
      if (svgEl && !svgEl.getAttribute("aria-label")) {
        const label = host.getAttribute("aria-label");
        if (label) svgEl.setAttribute("aria-label", label);
      }
      if (sourceEl) sourceEl.hidden = true;
      host.querySelector(".mermaid-error")?.remove();
    } catch (error) {
      if (destroyed) return;
      showSource(`${t("mermaid.error", lang)}: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const render = (): Promise<void> => {
    if (renderPromise) return renderPromise;
    renderPromise = doRender().finally(() => {
      renderPromise = null;
    });
    return renderPromise;
  };

  void render();

  return {
    render,
    source(): string {
      return sourceText(host);
    },
    destroy(): void {
      destroyed = true;
      mounted?.destroy();
      mounted = null;
    },
  };
}

const component = createComponent<HTMLElement, MermaidController>(".mermaid", mount);

export type MermaidApi = ComponentApi<HTMLElement, MermaidController>;

function init(root: ParentNode = document): ElementController<MermaidController>[] {
  return component.init(root);
}

function destroy(root: ParentNode = document): void {
  component.destroy(root);
}

export const Mermaid: MermaidApi = { init, of: component.of, destroy };
