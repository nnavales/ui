import {
  CodeBlock,
  Command,
  Modal,
  NativeSelect,
  Preview,
  Sidebar,
  Toc,
} from "ui-library";
import * as uiLibrary from "ui-library";
import { Icons } from "../../../system/dist/esm/components/icon/icons.js";
import { INLINE_EXAMPLES, STORY_FILES, storyLabel } from "./stories.ts";
import { REACT_EXAMPLES, renderAutoReactExample } from "./native-react.tsx";
import nativeSpecsData from "./api-native.json";
import { API, resolveDocsFramework, type DocsFramework } from "./api-section.ts";
import { GROUPS, GUIDES, slugify } from "./groups.ts";
import { BUTTON_FEATURED_EXAMPLES, buttonPage } from "./pages/button.ts";
import { genericPage } from "./pages/generic.ts";
import {
  accessibilityPage,
  changelogPage,
  gettingStartedPage,
  introductionPage,
  responsivePage,
  sizesPage,
  sizingPage,
  themingPage,
  tokensPage,
} from "./pages/extra.ts";
import type { PageResult } from "./pages/types.ts";
import { codeBlockMarkup, escapeHtml } from "./preview.ts";

const themeSvg = Icons.theme;
const searchSvg = Icons.search;
const langSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>`;
const checkSvg = Icons.check;
const collapseSvg = Icons.sidebarCollapse;

const componentForSlug = (slug: string): string | undefined =>
  GROUPS.flatMap((group) => group.components).find((name) => slugify(name) === slug);

const BUILDERS: Record<string, () => PageResult> = {
  button: buttonPage,
  introduction: introductionPage,
  sizes: sizesPage,
  sizing: sizingPage,
  responsive: responsivePage,
  "getting-started": gettingStartedPage,
  tokens: tokensPage,
  theming: themingPage,
  accessibility: accessibilityPage,
  changelog: changelogPage,
};

const pageFor = (slug: string): PageResult => {
  const builder = BUILDERS[slug];
  if (builder) return builder();
  const component = componentForSlug(slug);
  return genericPage(component ?? "Button");
};

const titleFor = (slug: string): string =>
  GUIDES.find((guide) => guide.slug === slug)?.label ??
  componentForSlug(slug) ??
  "Button";

const ORDERED_PAGES: { slug: string; label: string }[] = [
  ...GUIDES.map((guide) => ({ slug: guide.slug, label: guide.label })),
  ...GROUPS.flatMap((group) =>
    group.components.map((name) => ({ slug: slugify(name), label: name })),
  ),
];

const pageNavHtml = (slug: string): string => {
  const index = ORDERED_PAGES.findIndex((page) => page.slug === slug);
  if (index < 0) return "";
  const prev = ORDERED_PAGES[index - 1];
  const next = ORDERED_PAGES[index + 1];
  if (!prev && !next) return "";
  const fw = resolveDocsFramework();
  const fwSuffix = fw !== "vanilla" ? `&fw=${fw}` : "";
  const link = (page: { slug: string; label: string }, label: string, direction: string): string => `
    <a class="page-nav-link ${direction}" href="?page=${page.slug}${fwSuffix}" data-page="${page.slug}">
      <span class="page-nav-label">${label}</span>
      <span class="page-nav-title">${escapeHtml(page.label)}</span>
    </a>`;
  return `
<nav class="page-nav" aria-label="Previous and next pages">
  ${prev ? link(prev, "Previous", "") : ""}
  ${next ? link(next, "Next", "page-nav-next") : ""}
</nav>`;
};

const sidebarGroupsHtml = (): string =>
  GROUPS.map(
    (group) => `
<div class="sidebar-group">
  <button type="button" class="sidebar-group-label" aria-expanded="true">
    <span class="sidebar-group-label-text">${escapeHtml(group.label)}</span>
  </button>
  <div class="sidebar-group-content">
    ${group.components.map((name) => `<a class="sidebar-link" href="?page=${slugify(name)}" data-page="${slugify(name)}">${escapeHtml(name)}</a>`).join("")}
  </div>
</div>`,
  ).join("");

const vanillaSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"></path><path d="m8 6-6 6 6 6"></path></svg>`;
const reactSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"></circle><ellipse cx="12" cy="12" rx="10" ry="4"></ellipse><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"></ellipse><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"></ellipse></svg>`;
const svelteSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"></path><path d="m3 7 9 5 9-5"></path><path d="M12 22V12"></path></svg>`;

const frameworkButtonsHtml = (): string => {
  const current = resolveDocsFramework();
  const btn = (value: DocsFramework, label: string, icon: string): string =>
    `<button type="button" class="sidebar-link" data-fw="${value}" aria-pressed="${current === value}"${current === value ? ' aria-current="true"' : ""}>${icon}<span>${label}</span></button>`;
  return `${btn("vanilla", "Vanilla", vanillaSvg)}${btn("react", "React", reactSvg)}${btn("svelte", "Svelte", svelteSvg)}`;
};

const shellHtml = (): string => `
<div class="page-layout" id="docs-layout">
  <aside class="sidebar" id="nav" aria-label="Documentation">
    <div class="sidebar-header">
      <span class="sidebar-title heading-2">UI Library</span>
      <button type="button" class="btn btn-icon btn-ghost" id="docs-collapse" aria-label="Collapse sidebar" aria-expanded="true" aria-controls="nav">${collapseSvg}</button>
    </div>
    <nav class="sidebar-nav" id="nav-groups" aria-label="Components">
      <div class="sidebar-group" id="sidebar-actions">
        <button class="sidebar-link" id="docs-theme-toggle" type="button">${themeSvg}<span>Theme</span></button>
        <button class="sidebar-link" id="docs-lang-toggle" type="button" aria-label="Toggle language">${langSvg}<span>Language: <span id="docs-lang-current">EN</span></span></button>
        <button class="sidebar-link" id="docs-search" type="button">${searchSvg}<span>Search</span></button>
        ${frameworkButtonsHtml()}
      </div>
      <div class="sidebar-group">
        <button type="button" class="sidebar-group-label" aria-expanded="true">
          <span class="sidebar-group-label-text">Guides</span>
        </button>
        <div class="sidebar-group-content">
          ${GUIDES.map((guide) => `<a class="sidebar-link" href="?page=${guide.slug}" data-page="${guide.slug}">${escapeHtml(guide.label)}</a>`).join("")}
        </div>
      </div>
      ${sidebarGroupsHtml()}
    </nav>
    <div class="sidebar-footer"><span class="caption">Local documentation</span></div>
  </aside>
  <div class="sidebar-backdrop" id="docs-backdrop"></div>
  <div class="page-layout-content">
    <div class="page-layout-bar">
      <button type="button" class="btn btn-icon btn-ghost" id="docs-menu-toggle" aria-label="Toggle sidebar" aria-expanded="false" aria-controls="nav">${collapseSvg}</button>
    </div>
    <main class="page-layout-main" id="docs-main"></main>
  </div>
  <div class="page-layout-toc" id="docs-toc"></div>
</div>`;

const tocHtml = (items: PageResult["toc"]): string =>
  items.length
    ? `<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ul class="toc-list">${items.map((item) => `<li><a class="toc-link" href="#${item.id}">${escapeHtml(item.label)}</a></li>`).join("")}</ul></nav>`
    : "";

const storyModules = import.meta.glob("../../../examples/**/*.stories.js");
const svelteExampleLoaders = import.meta.glob("./native-svelte/**/*.svelte");
const svelteExampleSources = import.meta.glob("./native-svelte/**/*.svelte", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<unknown>>;
const nativeSlugOf = (path: string): string => path.split("/").pop()?.replace(/\.svelte$/, "") ?? "";
const isHandSveltePath = (path: string): boolean => !path.includes("/auto/");
let nativeCleanups: (() => void)[] = [];

interface MatrixCase {
  id: string;
  title: string;
  vanilla: { html: string; code: string };
  react: { component: string | null; props: Record<string, unknown>; children: string | null; code: string };
  svelte: {
    component: string | null;
    props: Record<string, unknown>;
    children: string | null;
    html?: string;
    code: string;
  };
}

const NATIVE_SPECS = nativeSpecsData as {
  matrix: Record<string, MatrixCase[]>;
};

const formatHtml = (html: string): string => {
  const voidTags = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
  ]);
  const tokens = html.replace(/>\s+</g, "><").split(/(<[^>]+>)/g).filter(Boolean);
  const lines: string[] = [];
  let depth = 0;
  for (const token of tokens) {
    if (token.startsWith("<!--")) {
      lines.push(`${"  ".repeat(depth)}${token.trim()}`);
    } else if (token.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      lines.push(`${"  ".repeat(depth)}${token.trim()}`);
    } else if (token.startsWith("<")) {
      lines.push(`${"  ".repeat(depth)}${token.trim()}`);
      const tag = token.match(/^<([a-zA-Z][\w-]*)/)?.[1]?.toLowerCase() ?? "";
      if (!voidTags.has(tag) && !token.endsWith("/>")) depth++;
    } else {
      const text = token.trim();
      if (text) lines.push(`${"  ".repeat(depth)}${text}`);
    }
  }
  return lines.join("\n");
};

let exampleGeneration = 0;
let activeExample: { host: HTMLElement; component: string } | null = null;

const loadVanillaExample = async (slug: string, main: HTMLElement, generation: number, skipExamples = false): Promise<void> => {
  const host = main.querySelector<HTMLElement>("#generic-overview");
  const previewHost = main.querySelector<HTMLElement>("#generic-example-preview");
  if (!host || !previewHost) return;
  try {
    const component = componentForSlug(slug);
    const buildExamples = (cells: { title: string; bodyHtml: string; code: string; live?: Node }[]): void => {
      const shown = cells.slice(0, 4);
      const label = storyLabel(slug);
      previewHost.innerHTML =
        shown
          .map(
            (cell, index) => `
    <div class="stack">
      <div class="cluster">
        <h3 class="heading-3">${escapeHtml(cell.title || `${component ?? slug} example ${index + 1}`)}</h3>
        <span class="spacer"></span>
        ${label ? `<code class="code-inline">${escapeHtml(label)}</code>` : ""}
      </div>
      <figure class="preview">
        <div class="preview-stage">${cell.live ? `<div data-live-stage="${index}" class="container"></div>` : `<div class="container">${cell.bodyHtml}</div>`}</div>
        <details class="preview-code">
          <summary class="preview-code-toggle">Code<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
          <div class="preview-code-body">${codeBlockMarkup(formatHtml(cell.code), "html")}</div>
        </details>
      </figure>
    </div>`,
          )
          .join("") +
        (cells.length > shown.length
          ? `<span class="caption">And ${cells.length - shown.length} more in the Overview above.</span>`
          : "");
      shown.forEach((cell, index) => {
        if (!cell.live) return;
        previewHost.querySelector(`[data-live-stage="${index}"]`)?.append(cell.live);
      });
      Preview.init(previewHost);
      CodeBlock.init(previewHost);
      const frameApi = component ? (uiLibrary as Record<string, unknown>)[component] : undefined;
      try {
        (frameApi as { init?: (root: ParentNode) => unknown } | undefined)?.init?.(previewHost);
      } catch {
        // Stories self-init during render; engines guard double mounts.
      }
      try {
        NativeSelect.init(previewHost);
      } catch {
        // Same guard rationale as above.
      }
      window.dispatchEvent(new Event("resize"));
    };
    const inline = INLINE_EXAMPLES[slug];
    if (inline) {
      host.innerHTML = inline;
      if (!skipExamples) buildExamples([{ title: `${component ?? slug} example`, bodyHtml: inline, code: inline }]);
    } else {
      const ref = STORY_FILES[slug];
      const loader = ref ? storyModules[ref.path] : undefined;
      if (!ref || !loader) return;
      const mod = (await loader()) as Record<string, unknown>;
      if (generation !== exampleGeneration) return;
      const story = (mod.Overview ??
        Object.values(mod).find((v) => v !== null && typeof v === "object" && "render" in v)) as
        | { render?: unknown }
        | undefined;
      if (typeof story?.render !== "function") return;
      const rendered = (story.render as () => unknown)();
      const dropTrailingApi = (node: Element): void => {
        const last = node.lastElementChild;
        if (last && /^\s*API\b/.test(last.textContent ?? "") && last.querySelector("table")) last.remove();
      };
      host.replaceChildren();
      if (typeof rendered === "string") {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = rendered;
        dropTrailingApi(wrapper.firstElementChild ?? wrapper);
        while (wrapper.firstChild) host.append(wrapper.firstChild);
      } else if (rendered instanceof Node) {
        if (rendered instanceof Element) dropTrailingApi(rendered);
        host.append(rendered);
      } else {
        return;
      }
      const codeClone = host.cloneNode(true) as HTMLElement;
      codeClone.querySelectorAll("[style]").forEach((el) => {
        const kept = Array.from(el.style).filter(
          (prop) => prop.startsWith("--") || prop === "flex" || prop.startsWith("flex-"),
        );
        if (kept.length) {
          el.setAttribute(
            "style",
            kept.map((prop) => `${prop}: ${el.style.getPropertyValue(prop)}`).join("; "),
          );
        } else {
          el.removeAttribute("style");
        }
      });
      const apiForInit = component ? (uiLibrary as Record<string, unknown>)[component] : undefined;
      try {
        (apiForInit as { init?: (root: ParentNode) => unknown } | undefined)?.init?.(host);
      } catch {
        // Stories self-init during render; engines guard double mounts.
      }
      try {
        CodeBlock.init(host);
        NativeSelect.init(host);
      } catch {
        // Same guard rationale as above.
      }
      window.dispatchEvent(new Event("resize"));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (generation !== exampleGeneration) return;
      if (component === "Select") {
        const selectApi = (
          uiLibrary as Record<string, { of?: (el: Element) => { close?: () => void } | undefined } | undefined>
        )["Select"];
        host.querySelectorAll(".select").forEach((el) => {
          try {
            selectApi?.of?.(el)?.close?.();
          } catch {
            // Already closed.
          }
        });
      }
      let liveCells: Element[] = [];
      try {
        const renderedAgain = (story.render as () => unknown)();
        const liveWrapper = document.createElement("div");
        let liveRoot: Element | null = null;
        if (typeof renderedAgain === "string") {
          liveWrapper.innerHTML = renderedAgain;
          liveRoot = liveWrapper.firstElementChild;
          if (liveRoot) dropTrailingApi(liveRoot);
        } else if (renderedAgain instanceof Element) {
          dropTrailingApi(renderedAgain);
          liveRoot = renderedAgain;
        }
        if (liveRoot) {
          const liveContainer = liveRoot.children.length === 1 ? liveRoot.firstElementChild : liveRoot;
          liveCells = liveContainer ? [...liveContainer.children] : [];
        }
      } catch {
        liveCells = [];
      }
      const codeRoot = codeClone.firstElementChild ?? codeClone;
      const codeContainer = codeRoot.children.length === 1 ? codeRoot.firstElementChild : codeRoot;
      const codeCellNodes = codeContainer ? [...codeContainer.children] : [];
      const clearDuplicateTitle = (cell: Element, title: string): void => {
        if (!title) return;
        cell.querySelectorAll("label, .label, .field-title").forEach((el) => {
          const text = el.textContent.trim();
          if (text && (text === title || title.startsWith(`${text} `))) {
            [...el.childNodes].forEach((node) => {
              if (node.nodeType === Node.TEXT_NODE) node.remove();
            });
          }
        });
      };
      const sourceCells = liveCells.length ? liveCells : codeCellNodes;
      const cells = sourceCells.map((cell, index) => {
        const title = cell.querySelector(".caption")?.textContent.trim() ?? "";
        cell.querySelector(".caption")?.remove();
        clearDuplicateTitle(cell, title);
        const codeCell = codeCellNodes[index];
        if (codeCell && codeCell !== cell) {
          codeCell.querySelector(".caption")?.remove();
          clearDuplicateTitle(codeCell, title);
        }
        return {
          title,
          bodyHtml: codeCell?.outerHTML ?? cell.outerHTML,
          code: codeCell?.outerHTML ?? cell.outerHTML,
          live: liveCells.length ? (cell as Node) : undefined,
        };
      });
      if (!skipExamples) {
        buildExamples(
          cells.length
            ? cells
            : [{ title: "", bodyHtml: codeClone.innerHTML, code: codeClone.innerHTML }],
        );
      }
    }
    if (component) activeExample = { host, component };
    const api = component ? (uiLibrary as Record<string, unknown>)[component] : undefined;
    try {
      (api as { init?: (root: ParentNode) => unknown } | undefined)?.init?.(host);
    } catch {
      // Stories self-init during render; engines guard double mounts.
    }
    try {
      CodeBlock.init(host);
      NativeSelect.init(host);
    } catch {
      // Same guard rationale as above.
    }
    window.dispatchEvent(new Event("resize"));
  } catch {
    const caption =
      host.querySelector(".caption") ?? main.querySelector("#generic-example-preview .caption");
    if (caption) caption.textContent = "Example unavailable.";
  }
};

const buildCodeDetails = (code: string, language: string): HTMLElement => {
  const details = document.createElement("details");
  details.className = "preview-code";
  const summary = document.createElement("summary");
  summary.className = "preview-code-toggle";
  summary.innerHTML = `Code<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>`;
  const body = document.createElement("div");
  body.className = "preview-code-body";
  body.innerHTML = codeBlockMarkup(code, language);
  details.append(summary, body);
  return details;
};

const buildExampleFigure = (
  parent: HTMLElement,
  title: string,
  code: string,
  language: string,
  slug: string,
  caseId?: string,
): HTMLElement => {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  if (caseId) wrap.dataset.matrixCase = caseId;
  const cluster = document.createElement("div");
  cluster.className = "cluster";
  const heading = document.createElement("h3");
  heading.className = "heading-3";
  heading.textContent = title;
  const spacer = document.createElement("span");
  spacer.className = "spacer";
  cluster.append(heading, spacer);
  const labelText = storyLabel(slug);
  if (labelText && !caseId) {
    const path = document.createElement("code");
    path.className = "code-inline";
    path.textContent = labelText;
    cluster.append(path);
  }
  const figure = document.createElement("figure");
  figure.className = "preview";
  const stage = document.createElement("div");
  stage.className = "preview-stage";
  const liveHost = document.createElement("div");
  liveHost.className = "container";
  stage.append(liveHost);
  figure.append(stage, buildCodeDetails(code, language));
  wrap.append(cluster, figure);
  parent.append(wrap);
  return liveHost;
};

const uniquifyIds = (container: HTMLElement): void => {
  const nodes = container.querySelectorAll<HTMLElement>("[id]");
  nodes.forEach((el) => {
    const oldId = el.id;
    if (!oldId) return;
    const newId = `${oldId}-${Math.random().toString(36).slice(2, 7)}`;
    el.id = newId;
    container.querySelectorAll<HTMLElement>(`[data-modal-target="${oldId}"], [data-dialog-open="${oldId}"], [data-sheet-open="${oldId}"]`).forEach((trigger) => {
      if (trigger.dataset.modalTarget === oldId) trigger.dataset.modalTarget = newId;
      if (trigger.dataset.dialogOpen === oldId) trigger.dataset.dialogOpen = newId;
      if (trigger.dataset.sheetOpen === oldId) trigger.dataset.sheetOpen = newId;
    });
    container.querySelectorAll<HTMLElement>(`[aria-controls="${oldId}"], [aria-labelledby="${oldId}"], [for="${oldId}"]`).forEach((a) => {
      if (a.getAttribute("aria-controls") === oldId) a.setAttribute("aria-controls", newId);
      if (a.getAttribute("aria-labelledby") === oldId) a.setAttribute("aria-labelledby", newId);
      if (a.getAttribute("for") === oldId) a.setAttribute("for", newId);
    });
  });
};

const initVanillaContainer = (container: HTMLElement, componentName: string): void => {
  const api = (uiLibrary as Record<string, unknown>)[componentName] as
    | { init?: (root: ParentNode) => unknown; destroy?: (root: ParentNode) => unknown; create?: (el: Element, opts: unknown) => unknown; mount?: (target: HTMLElement, config: unknown) => unknown }
    | undefined;

  if (componentName === "Chart") {
    const ChartApi = (uiLibrary as Record<string, {
      mount?: (container: HTMLElement, config: unknown) => unknown;
      create?: (config: unknown) => HTMLElement;
      init?: (root: ParentNode) => unknown;
    }>)["Chart"];
    container.querySelectorAll<HTMLElement>(".chart-card-canvas, [data-chart], [data-chart-preset]").forEach((target) => {
      if (target.dataset.chartMounted === "true") return;
      try {
        const preset = target.dataset.chartPreset || "line";
        const config = {
          preset,
          data: { labels: ["Jan", "Feb", "Mar"], series: [{ name: "Sales", data: [40, 65, 50] }] },
        };
        if (typeof ChartApi?.mount === "function") {
          ChartApi.mount(target, config);
        } else if (typeof ChartApi?.create === "function") {
          const el = ChartApi.create(config);
          target.replaceWith(el);
        }
        target.dataset.chartMounted = "true";
      } catch {
        // Guard against mount errors in docs.
      }
    });
    return;
  }

  try {
    uniquifyIds(container);
    if (componentName === "Dialog" || componentName === "Modal" || componentName === "Sheet") {
      (uiLibrary as Record<string, { init?: (root: ParentNode) => unknown }>)["Modal"]?.init?.(container);
      (uiLibrary as Record<string, { init?: (root: ParentNode) => unknown }>)["Sheet"]?.init?.(container);
    } else {
      api?.init?.(container);
    }
  } catch {
    // Engines guard double mounts.
  }
  try {
    CodeBlock.init(container);
  } catch {
    // Guard double mounts.
  }
  try {
    (uiLibrary as Record<string, { init?: (root: ParentNode) => unknown }>)["NativeSelect"]?.init?.(container);
  } catch {
    // Guard double mounts.
  }
  if (componentName === "Toast") {
    container.querySelectorAll<HTMLElement>("[data-toast-type]").forEach((btn) => {
      if (btn.dataset.toastBound === "true") return;
      btn.dataset.toastBound = "true";
      btn.addEventListener("click", () => {
        const type = btn.dataset.toastType;
        (uiLibrary as Record<string, { show?: (opts: unknown) => void }>)["Toast"]?.show?.({
          title: "Saved",
          ...(type && type !== "default" ? { type } : {}),
        });
      });
    });
  }
  nativeCleanups.push(() => {
    try {
      api?.destroy?.(container);
    } catch {
      // Already detached.
    }
  });
};

const mountComponentMatrix = async (
  componentName: string,
  slug: string,
  main: HTMLElement,
  generation: number,
): Promise<void> => {
  const framework = resolveDocsFramework();
  const overviewHostEl = main.querySelector<HTMLElement>("#generic-overview");
  const previewHost = main.querySelector<HTMLElement>("#generic-example-preview");
  if (!overviewHostEl || !previewHost) return;

  const cases = NATIVE_SPECS.matrix[componentName];
  if (!cases?.length) {
    overviewHostEl.dataset.fwError = "missing-matrix";
    previewHost.dataset.fwError = "missing-matrix";
    overviewHostEl.innerHTML = `<span class="caption">Missing matrix cases for ${escapeHtml(componentName)}.</span>`;
    previewHost.innerHTML = `<span class="caption">Missing matrix cases for ${escapeHtml(componentName)}.</span>`;
    return;
  }

  const language = framework === "react" ? "jsx" : "html";
  const codeFor = (c: MatrixCase): string =>
    framework === "vanilla" ? c.vanilla.code : framework === "react" ? c.react.code : c.svelte.code;

  const WIDE_OVERVIEW_COMPONENTS = new Set([
    "Table",
    "DataTable",
    "Chart",
    "Carousel",
    "Resizable",
    "Sidebar",
    "NavigationMenu",
    "CodeBlock",
    "Mermaid",
    "AmbientBackground",
    "Calendar",
    "DatePicker",
    "Card",
    "Accordion",
    "Tabs",
    "ScrollArea",
  ]);
  const overviewLayoutClass = WIDE_OVERVIEW_COMPONENTS.has(componentName)
    ? "stack container"
    : "grid container";

  if (framework === "vanilla") {
    const overviewContainer = document.createElement("div");
    overviewContainer.className = overviewLayoutClass;
    overviewHostEl.replaceChildren(overviewContainer);
    for (const c of cases) {
      const cell = document.createElement("div");
      cell.className = "stack";
      cell.dataset.matrixCase = c.id;
      const caption = document.createElement("span");
      caption.className = "caption";
      caption.textContent = c.title;
      const stage = document.createElement("div");
      stage.innerHTML = c.vanilla.html;
      cell.append(caption, stage);
      overviewContainer.append(cell);
    }
    initVanillaContainer(overviewContainer, componentName);
    overviewHostEl.dataset.fwMounted = "vanilla";
    overviewHostEl.dataset.caseCount = String(cases.length);

    previewHost.replaceChildren();
    if (slug === "button") {
      const featuredWrap = document.createElement("div");
      featuredWrap.className = "stack";
      featuredWrap.dataset.featuredExamples = "true";
      for (const ex of BUTTON_FEATURED_EXAMPLES) {
        const liveHost = buildExampleFigure(featuredWrap, ex.title, ex.code, "html", slug);
        liveHost.innerHTML = ex.bodyHtml;
      }
      previewHost.append(featuredWrap);
    }
    for (const c of cases) {
      const liveHost = buildExampleFigure(previewHost, c.title, c.vanilla.code, "html", slug, c.id);
      liveHost.innerHTML = c.vanilla.html;
      initVanillaContainer(liveHost, componentName);
    }
    previewHost.dataset.fwMounted = "vanilla";
    previewHost.dataset.caseCount = String(cases.length);
    CodeBlock.init(overviewHostEl);
    CodeBlock.init(previewHost);
    Preview.init(previewHost);
    window.dispatchEvent(new Event("resize"));
    return;
  }

  if (framework === "react") {
    const { createRoot } = await import("react-dom/client");
    if (generation !== exampleGeneration) return;

    const overviewContainer = document.createElement("div");
    overviewContainer.className = overviewLayoutClass;
    overviewHostEl.replaceChildren(overviewContainer);
    for (const c of cases) {
      const cell = document.createElement("div");
      cell.className = "stack";
      cell.dataset.matrixCase = c.id;
      const caption = document.createElement("span");
      caption.className = "caption";
      caption.textContent = c.title;
      const hostEl = document.createElement("div");
      cell.append(caption, hostEl);
      overviewContainer.append(cell);
      const root = createRoot(hostEl);
      root.render(renderAutoReactExample(componentName, c.react));
      nativeCleanups.push(() => root.unmount());
    }
    overviewHostEl.dataset.fwMounted = "react";
    overviewHostEl.dataset.caseCount = String(cases.length);

    previewHost.replaceChildren();
    const featured = REACT_EXAMPLES[slug];
    if (featured) {
      const featuredWrap = document.createElement("div");
      featuredWrap.className = "stack";
      featuredWrap.dataset.featuredExamples = "true";
      const liveHost = buildExampleFigure(featuredWrap, `${featured.title} (Featured)`, featured.code, "jsx", slug);
      const root = createRoot(liveHost);
      root.render(featured.render());
      nativeCleanups.push(() => root.unmount());
      previewHost.append(featuredWrap);
    }
    for (const c of cases) {
      const liveHost = buildExampleFigure(previewHost, c.title, c.react.code, "jsx", slug, c.id);
      const root = createRoot(liveHost);
      root.render(renderAutoReactExample(componentName, c.react));
      nativeCleanups.push(() => root.unmount());
    }
    previewHost.dataset.fwMounted = "react";
    previewHost.dataset.caseCount = String(cases.length);
    CodeBlock.init(overviewHostEl);
    CodeBlock.init(previewHost);
    return;
  }

  // Svelte
  const [{ mount, unmount }, hostMod] = await Promise.all([
    import("svelte"),
    import("./SpecimenHost.svelte"),
  ]);
  if (generation !== exampleGeneration) return;
  const SpecimenHost = hostMod.default as never;

  const overviewContainer = document.createElement("div");
  overviewContainer.className = overviewLayoutClass;
  overviewHostEl.replaceChildren(overviewContainer);
  for (const c of cases) {
    const cell = document.createElement("div");
    cell.className = "stack";
    cell.dataset.matrixCase = c.id;
    const caption = document.createElement("span");
    caption.className = "caption";
    caption.textContent = c.title;
    const hostEl = document.createElement("div");
    cell.append(caption, hostEl);
    overviewContainer.append(cell);
    const app = mount(SpecimenHost, {
      target: hostEl,
      props: {
        componentName,
        targetComponent: c.svelte.component,
        props: c.svelte.props,
        children: c.svelte.children,
        html: c.svelte.html ?? null,
      },
    });
    nativeCleanups.push(() => {
      void unmount(app);
    });
  }
  overviewHostEl.dataset.fwMounted = "svelte";
  overviewHostEl.dataset.caseCount = String(cases.length);

  previewHost.replaceChildren();
  const handPath = Object.keys(svelteExampleLoaders).find(
    (key) => isHandSveltePath(key) && nativeSlugOf(key) === slug,
  );
  if (handPath) {
    const [mod, source] = await Promise.all([
      svelteExampleLoaders[handPath]() as Promise<Record<string, unknown>>,
      svelteExampleSources[handPath]().catch(() => ""),
    ]);
    if (generation !== exampleGeneration) return;
    if (mod.default) {
      const featuredWrap = document.createElement("div");
      featuredWrap.className = "stack";
      featuredWrap.dataset.featuredExamples = "true";
      const liveHost = buildExampleFigure(
        featuredWrap,
        `${componentName} (Featured)`,
        String(source).trim(),
        "html",
        slug,
      );
      const app = mount(mod.default as never, { target: liveHost });
      nativeCleanups.push(() => {
        void unmount(app);
      });
      previewHost.append(featuredWrap);
    }
  }
  for (const c of cases) {
    const liveHost = buildExampleFigure(previewHost, c.title, c.svelte.code, "html", slug, c.id);
    const app = mount(SpecimenHost, {
      target: liveHost,
      props: {
        componentName,
        targetComponent: c.svelte.component,
        props: c.svelte.props,
        children: c.svelte.children,
        html: c.svelte.html ?? null,
      },
    });
    nativeCleanups.push(() => {
      void unmount(app);
    });
  }
  previewHost.dataset.fwMounted = "svelte";
  previewHost.dataset.caseCount = String(cases.length);
  CodeBlock.init(overviewHostEl);
  CodeBlock.init(previewHost);
};

const loadGenericExample = async (slug: string, main: HTMLElement, generation: number): Promise<void> => {
  const componentName = componentForSlug(slug);
  if (componentName) {
    await mountComponentMatrix(componentName, slug, main, generation);
    return;
  }
  await loadVanillaExample(slug, main, generation, false);
};

export function mountDocs(): void {
  const root = document.getElementById("root");
  if (!root) return;
  root.innerHTML = shellHtml();

  const main = root.querySelector<HTMLElement>("#docs-main")!;
  const tocContainer = root.querySelector<HTMLElement>("#docs-toc")!;
  let currentTocNav: HTMLElement | null = null;

  const routeFromUrl = (): string => new URLSearchParams(location.search).get("page") ?? "button";

  const renderPage = (slug: string): void => {
    for (const cleanup of nativeCleanups) {
      try {
        cleanup();
      } catch {
        // Already unmounted.
      }
    }
    nativeCleanups = [];
    if (activeExample) {
      const api = (uiLibrary as Record<string, { destroy?: (root: ParentNode) => unknown } | undefined>)[
        activeExample.component
      ];
      try {
        api?.destroy?.(activeExample.host);
      } catch {
        // The previous example host is already detached.
      }
      const previewHostEl = document.querySelector("#generic-example-preview");
      if (previewHostEl) {
        try {
          api?.destroy?.(previewHostEl);
        } catch {
          // Already detached.
        }
      }
      activeExample = null;
    }
    exampleGeneration++;
    const result = pageFor(slug);
    main.innerHTML = result.html + pageNavHtml(slug);

    if (currentTocNav) Toc.destroy(currentTocNav);
    tocContainer.innerHTML = tocHtml(result.toc);
    currentTocNav = tocContainer.querySelector<HTMLElement>(".toc");
    if (currentTocNav) Toc.init(currentTocNav);

    Preview.init(main);
    CodeBlock.init(main);
    void loadGenericExample(slug, main, exampleGeneration);

    root.querySelectorAll<HTMLAnchorElement>("[data-page]").forEach((link) => {
      if (link.dataset.page === slug) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    document.title = `${titleFor(slug)} — UI Library`;
  };

  const navigate = (slug: string): void => {
    const fw = resolveDocsFramework();
    history.pushState(null, "", `?page=${slug}${fw !== "vanilla" ? `&fw=${fw}` : ""}`);
    renderPage(slug);
    window.scrollTo(0, 0);
  };

  const copyOriginals = new WeakMap<HTMLElement, { html: string; label: string | null }>();
  const copyTimers = new WeakMap<HTMLElement, number>();
  root.addEventListener("click", (event) => {
    const target = event.target as Element;
    const fwButton = target.closest<HTMLElement>("[data-fw]");
    if (fwButton?.dataset.fw) {
      const fw = fwButton.dataset.fw;
      try {
        localStorage.setItem("ui-docs-fw", fw);
      } catch {
        // Storage unavailable; the URL still carries the choice.
      }
      const params = new URLSearchParams(location.search);
      if (fw === "vanilla") params.delete("fw");
      else params.set("fw", fw);
      history.replaceState(null, "", `?${params.toString()}`);
      document.querySelectorAll<HTMLElement>("[data-fw]").forEach((btn) => {
        const active = btn.dataset.fw === fw;
        btn.setAttribute("aria-pressed", String(active));
        if (btn.classList.contains("sidebar-link")) {
          if (active) btn.setAttribute("aria-current", "true");
          else btn.removeAttribute("aria-current");
        } else {
          btn.classList.toggle("btn-default", active);
          btn.classList.toggle("btn-ghost", !active);
        }
      });
      const scrollY = window.scrollY;
      renderPage(routeFromUrl());
      window.scrollTo(0, scrollY);
      return;
    }
    const copyButton = target.closest<HTMLElement>("[data-copy]");
    if (copyButton) {
      void (async () => {
        try {
          await navigator.clipboard?.writeText(copyButton.dataset.copy ?? "");
        } catch {
          return;
        }
        if (!copyOriginals.has(copyButton)) {
          copyOriginals.set(copyButton, {
            html: copyButton.innerHTML,
            label: copyButton.getAttribute("aria-label"),
          });
        }
        copyButton.innerHTML = checkSvg;
        copyButton.setAttribute("aria-label", "Copied");
        const previous = copyTimers.get(copyButton);
        if (previous) window.clearTimeout(previous);
        copyTimers.set(
          copyButton,
          window.setTimeout(() => {
            const original = copyOriginals.get(copyButton);
            if (original) {
              copyButton.innerHTML = original.html;
              if (original.label) copyButton.setAttribute("aria-label", original.label);
              copyOriginals.delete(copyButton);
            }
            copyTimers.delete(copyButton);
          }, 1500),
        );
      })();
      return;
    }
    const link = target.closest<HTMLAnchorElement>("[data-page]");
    if (link) {
      event.preventDefault();
      document.body.removeAttribute("data-sidebar-open");
      navigate(link.dataset.page ?? "button");
    }
  });

  window.addEventListener("popstate", () => renderPage(routeFromUrl()));

  const isMobile = (): boolean => window.matchMedia("(max-width: 800px)").matches;
  const toggleSidebar = (): void => {
    if (isMobile()) document.body.toggleAttribute("data-sidebar-open");
    else document.body.toggleAttribute("data-sidebar-collapsed");
    const expanded = isMobile()
      ? document.body.hasAttribute("data-sidebar-open")
      : !document.body.hasAttribute("data-sidebar-collapsed");
    root.querySelector("#docs-collapse")?.setAttribute("aria-expanded", String(expanded));
    root.querySelector("#docs-collapse")?.setAttribute("aria-label", expanded ? "Collapse sidebar" : "Expand sidebar");
    root.querySelector("#docs-menu-toggle")?.setAttribute("aria-expanded", String(expanded));
  };
  root.querySelector("#docs-collapse")?.addEventListener("click", toggleSidebar);
  root.querySelector("#docs-menu-toggle")?.addEventListener("click", toggleSidebar);
  root.querySelector("#docs-backdrop")?.addEventListener("click", () => {
    document.body.removeAttribute("data-sidebar-open");
    root.querySelector("#docs-menu-toggle")?.setAttribute("aria-expanded", "false");
  });

  const syncTheme = (theme: string): void => {
    document.documentElement.dataset.theme = theme;
  };
  root.querySelector("#docs-theme-toggle")?.addEventListener("click", () => {
    syncTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  syncTheme(document.documentElement.dataset.theme || "dark");

  const langCurrent = root.querySelector<HTMLElement>("#docs-lang-current")!;
  const storedLang = localStorage.getItem("ui-lang");
  if (storedLang) document.documentElement.lang = storedLang;
  const paintLang = (): void => {
    langCurrent.textContent = document.documentElement.lang.startsWith("es") ? "ES" : "EN";
  };
  paintLang();
  root.querySelector("#docs-lang-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.lang.startsWith("es") ? "en" : "es";
    localStorage.setItem("ui-lang", next);
    document.documentElement.lang = next;
    paintLang();
    location.reload();
  });

  let searchDialog: HTMLElement | null = null;
  let searchCommand: HTMLElement | null = null;
  const openSearch = (): void => {
    if (!searchDialog) {
      searchDialog = document.createElement("div");
      searchDialog.className = "dialog command-dialog";
      searchDialog.id = "component-search-dialog";
      searchDialog.setAttribute("role", "dialog");
      searchDialog.setAttribute("aria-modal", "true");
      searchDialog.setAttribute("aria-label", "Search components");
      const entries = [
        ...GUIDES.map((guide) => ({ name: guide.label, slug: guide.slug, group: "Guides" })),
        ...GROUPS.flatMap((group) =>
          group.components.map((name) => ({
            name,
            slug: slugify(name),
            group: group.label.replace(/^\d+\s*·\s*/, ""),
          })),
        ),
      ];
      searchDialog.innerHTML = `
        <div class="command">
          <input class="command-input" type="text" placeholder="Search components..." aria-label="Search components">
          <div class="command-list">
            ${entries.map((entry) => `<div class="command-item" data-value="${escapeHtml(entry.slug)}"><span>${escapeHtml(entry.name)}</span><span class="caption">${escapeHtml(entry.group)}</span></div>`).join("")}
          </div>
          <div class="command-empty">No components found.</div>
        </div>`;
      document.body.append(searchDialog);
      searchCommand = searchDialog.querySelector<HTMLElement>(".command");
      Modal.init(searchDialog);
      if (searchCommand) Command.init(searchCommand);
      searchCommand?.addEventListener("commandaction", (event) => {
        const detail = (event as CustomEvent<{ value: string }>).detail;
        if (!detail?.value) return;
        Modal.of(searchDialog)?.close();
        document.body.removeAttribute("data-sidebar-open");
        navigate(detail.value);
      });
    }
    Modal.of(searchDialog)?.open();
    setTimeout(() => {
      searchCommand?.querySelector<HTMLInputElement>(".command-input")?.focus();
    }, 80);
  };
  root.querySelector("#docs-search")?.addEventListener("click", openSearch);

  Sidebar.init(root);
  NativeSelect.init(root);
  renderPage(routeFromUrl());
}

export { API };
