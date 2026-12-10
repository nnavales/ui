import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";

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
  mountAsync(
    element: HTMLElement,
    text: string,
    options?: Record<string, unknown>,
  ): Promise<PeleMounted>;
}

type PeleModule = {
  mountAsync: PeleLike["mountAsync"];
};

// The lazy entry is loaded as a module so each diagram type ships in its
// own chunk instead of the full global bundle.
const loadPele = (): Promise<PeleModule> =>
  import("../../../vendor/pele-esm/lazy.js") as unknown as Promise<PeleModule>;

const sourceText = (host: HTMLElement): string => {
  const source = host.querySelector<HTMLElement>(".mermaid-source");
  if (source) return source.textContent ?? "";
  return host.textContent ?? "";
};

function mount(host: HTMLElement): MermaidController {
  const lang = resolveLocale(host).language;
  let peleModule: PeleModule | null = null;
  let destroyed = false;
  let mounted: PeleMounted | null = null;

  const renderContainer = host.querySelector<HTMLElement>(".mermaid-render");
  const sourceEl = host.querySelector<HTMLElement>(".mermaid-source");

  const showSource = (message?: string): void => {
    if (!sourceEl && !host.querySelector(".mermaid-source")) {
      const pre = document.createElement("pre");
      pre.className = "mermaid-source";
      pre.textContent = sourceText(host).trim();
      host.append(pre);
    }
    if (message) {
      let note = host.querySelector<HTMLElement>(".mermaid-error");
      if (!note) {
        note = document.createElement("p");
        note.className = "mermaid-error";
        host.append(note);
      }
      note.textContent = message;
    }
    const currentSource = host.querySelector<HTMLElement>(".mermaid-source");
    if (currentSource) currentSource.hidden = false;
  };

  const render = async (): Promise<void> => {
    if (destroyed) return;
    const text = sourceText(host);
    if (!text.trim()) return;
    if (!peleModule) {
      try {
        peleModule = await loadPele();
      } catch {
        peleModule = null;
      }
    }
    if (!peleModule) {
      showSource(t("mermaid.unavailable", lang));
      return;
    }
    const target = renderContainer ?? (() => {
      const div = document.createElement("div");
      div.className = "mermaid-render";
      host.append(div);
      return div;
    })();
    if (!mounted) {
      mounted = await peleModule.mountAsync(target, text, {
        links: false,
        images: false,
        zoom: false,
        onError: () => {
          // Pele already paints its own error inside the container. The host
          // only mirrors the failed state and keeps the source readable.
          if (destroyed) return;
          host.removeAttribute("data-rendered");
          showSource();
          const peleError = target.querySelector<HTMLElement>(".pele-error");
          if (peleError) peleError.setAttribute("role", "alert");
        },
      });
    } else {
      mounted.update(text);
    }
    if (destroyed) return;
    if (!mounted || mounted.error) {
      host.removeAttribute("data-rendered");
      showSource();
      const peleError = target.querySelector<HTMLElement>(".pele-error");
      if (peleError) peleError.setAttribute("role", "alert");
      return;
    }
    host.setAttribute("data-rendered", "true");
    const svgEl = target.querySelector("svg");
    if (svgEl && !svgEl.getAttribute("role")) svgEl.setAttribute("role", "img");
    if (svgEl && !svgEl.getAttribute("aria-label")) {
      const label = host.getAttribute("aria-label");
      if (label) svgEl.setAttribute("aria-label", label);
    }
    const currentSource = host.querySelector<HTMLElement>(".mermaid-source");
    if (currentSource) currentSource.hidden = true;
    host.querySelector(".mermaid-error")?.remove();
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
