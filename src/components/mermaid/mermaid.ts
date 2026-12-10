import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { getPeer, resolveToken } from "../../internal/environments.js";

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
  mount(
    element: HTMLElement,
    text: string,
    options?: {
      links?: boolean;
      images?: boolean;
      onError?: (error: unknown) => void;
      [key: string]: unknown;
    },
  ): PeleMounted;
}

const sourceText = (host: HTMLElement): string => {
  const source = host.querySelector<HTMLElement>(".mermaid-source");
  if (source) return source.textContent ?? "";
  return host.textContent ?? "";
};

// Pele theming, Chart style: no --pele-* tokens in themes.css. The component
// reads the design tokens already defined there and writes the resolved
// values as inline properties on the host, so svg.pele inherits them and a
// scoped [data-theme] container keeps working. Defaults stay on the theme
// bg/fg scale: background is --bg, text and lines are --foreground, node
// fills are a faint fg tint over bg, and borders a stronger fg tint. No
// solid accent fills by default. Series diagrams use the accent palette.
const PELE_VARS: Record<string, string> = {
  "--pele-bg": "--bg",
  "--pele-fg": "--foreground",
  "--pele-fg-on-light": "--foreground",
  "--pele-fg-on-dark": "--bg",
  "--pele-muted": "--muted-foreground",
  "--pele-line": "--foreground",
  "--pele-surface": "color-mix(in srgb, var(--foreground) 6%, var(--bg))",
  "--pele-surface-alt": "color-mix(in srgb, var(--foreground) 12%, var(--bg))",
  "--pele-border": "color-mix(in srgb, var(--foreground) 35%, var(--bg))",
  "--pele-accent": "--accent-blue",
  "--pele-critical": "--destructive",
  "--pele-error": "--destructive",
  "--pele-radius": "--radius",
  "--pele-series-1": "--accent-blue",
  "--pele-series-2": "--accent-orange",
  "--pele-series-3": "--success",
  "--pele-series-4": "--destructive",
  "--pele-series-5": "--accent-cyan",
  "--pele-series-6": "--warning",
  "--pele-series-7": "--accent-lilac",
  "--pele-series-8": "--accent-rose",
};

const FONT_VARS: Record<string, string> = {
  "--pele-font": "--font-sans",
  "--pele-font-mono": "--font-mono",
};

const readToken = (token: string, property: string, host: HTMLElement): string => {
  // getComputedStyle on a detached host returns "" for custom properties, so
  // fall back to the document root when the host is not connected yet. Chart's
  // readTokens does the same: scoped first, then the root tokens.
  if (token.includes("var(")) {
    // A color-mix expression resolves through the probe itself.
    const probe = document.createElement("div");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    probe.style.setProperty(property, token);
    (host.isConnected ? host : document.documentElement).appendChild(probe);
    const value = getComputedStyle(probe).getPropertyValue(property).trim();
    probe.remove();
    return value;
  }
  const resolved = resolveToken(token, property, host.isConnected ? host : undefined);
  if (resolved) return resolved;
  return resolveToken(token, property);
};

const applyPeleTheme = (host: HTMLElement): void => {
  for (const [peleVar, token] of Object.entries(PELE_VARS)) {
    const value = readToken(token, "color", host);
    if (value) host.style.setProperty(peleVar, value);
  }
  for (const [peleVar, token] of Object.entries(FONT_VARS)) {
    const value = readToken(token, "font-family", host);
    if (value) host.style.setProperty(peleVar, value);
  }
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
    applyPeleTheme(host);
    if (!mounted) {
      mounted = pele.mount(target, text, {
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
    if (mounted.error) {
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

  const render = (): Promise<void> => {
    if (renderPromise) return renderPromise;
    renderPromise = doRender().finally(() => {
      renderPromise = null;
    });
    return renderPromise;
  };

  void render();

  // Pele colors come from CSS variables, so a theme flip needs no re-render
  // of the SVG. It only needs the inline values refreshed from the tokens.
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.attributeName === "data-theme") {
        applyPeleTheme(host);
        break;
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  return {
    render,
    source(): string {
      return sourceText(host);
    },
    destroy(): void {
      destroyed = true;
      observer.disconnect();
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
