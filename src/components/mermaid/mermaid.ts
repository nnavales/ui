import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { getPeer, resolveToken } from "../../internal/environments.js";

export type MermaidController = ComponentController & {
  render(): Promise<void>;
  source(): string;
};

interface MermaidLike {
  initialize(config: Record<string, unknown>): void;
  render(id: string, text: string): Promise<{ svg: string }>;
  parse(text: string): Promise<unknown>;
}

let uid = 0;
let initializedForTheme = "";

const color = (token: string, fallback: string): string => {
  const value = resolveToken(token, "color");
  return value && value !== "transparent" ? value : fallback;
};

const fontFamily = (): string => {
  const value = resolveToken("--font-sans", "font-family");
  return value || "Inter, system-ui, sans-serif";
};

const themeVariables = () => {
  const background = color("--surface", "#2a2f32");
  const foreground = color("--foreground", "#d3d9da");
  const muted = color("--muted-foreground", "#98a4a6");
  const border = color("--border", "#363b3e");
  const accent = color("--accent-blue", "#79bcf6");
  const success = color("--success", "#89e28d");
  const warning = color("--warning", "#e3b341");
  return {
    darkMode: true,
    background,
    primaryColor: background,
    primaryBorderColor: border,
    primaryTextColor: foreground,
    secondaryColor: background,
    secondaryBorderColor: border,
    secondaryTextColor: foreground,
    tertiaryColor: background,
    tertiaryBorderColor: border,
    tertiaryTextColor: foreground,
    lineColor: muted,
    textColor: foreground,
    mainBkg: background,
    nodeBorder: border,
    clusterBkg: background,
    edgeLabelBackground: background,
    labelTextColor: foreground,
    actorBkg: background,
    actorBorder: border,
    actorTextColor: foreground,
    actorLineColor: border,
    signalColor: foreground,
    signalTextColor: foreground,
    labelColor: foreground,
    loopTextColor: foreground,
    noteBkgColor: background,
    noteTextColor: foreground,
    noteBorderColor: border,
    pie1: accent,
    pie2: success,
    pie3: warning,
    fontFamily: fontFamily(),
    fontSize: "14px",
  };
};

const ensureInitialized = (mermaid: MermaidLike): string => {
  const theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
  const key = `${theme}|${color("--surface", "")}|${color("--foreground", "")}`;
  if (initializedForTheme !== key) {
    mermaid.initialize({
      startOnLoad: false,
      theme: "base",
      securityLevel: "strict",
      fontFamily: fontFamily(),
      themeVariables: themeVariables(),
      curve: "basis",
    });
    initializedForTheme = key;
  }
  return key;
};

const sourceText = (host: HTMLElement): string => {
  const source = host.querySelector<HTMLElement>(".mermaid-source");
  if (source) return source.textContent ?? "";
  return host.textContent ?? "";
};

function mount(host: HTMLElement): MermaidController {
  const lang = resolveLocale(host).language;
  const mermaid = getPeer<MermaidLike>("mermaid");
  let destroyed = false;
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
    if (!mermaid) {
      showSource(t("mermaid.unavailable", lang));
      return;
    }
    ensureInitialized(mermaid);
    try {
      const id = `mermaid-${++uid}`;
      const { svg } = await mermaid.render(id, text);
      if (destroyed) return;
      const target = renderContainer ?? (() => {
        const div = document.createElement("div");
        div.className = "mermaid-render";
        host.append(div);
        return div;
      })();
      target.innerHTML = svg;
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

  const onThemeChange = (): void => {
    void render();
  };

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.attributeName === "data-theme") {
        onThemeChange();
        break;
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  void render();

  return {
    render,
    source(): string {
      return sourceText(host);
    },
    destroy(): void {
      destroyed = true;
      observer.disconnect();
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
