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
      <button type="button" class="btn btn-icon btn-ghost" id="docs-collapse" data-sidebar-toggle aria-label="Collapse sidebar" aria-expanded="true" aria-controls="nav">${collapseSvg}</button>
    </div>
    <div class="sidebar-actions">
      <button class="sidebar-link" id="docs-theme-toggle" type="button">${themeSvg}<span>Theme</span></button>
      <button class="sidebar-link" id="docs-lang-toggle" type="button" aria-label="Toggle language">${langSvg}<span>Language: <span id="docs-lang-current">EN</span></span></button>
      <button class="sidebar-link" id="docs-search" type="button">${searchSvg}<span>Search</span></button>
      ${frameworkButtonsHtml()}
    </div>
    <nav class="sidebar-nav" id="nav-groups" aria-label="Components">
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
  kind?: "base" | "size" | "variant" | "layout" | "prop" | "other";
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
  const figure = document.createElement("figure");
  figure.className = "preview";
  const stage = document.createElement("div");
  stage.className = "preview-stage";
  const liveHost = document.createElement("div");
  liveHost.className = "container";
  stage.append(liveHost);
  figure.append(stage, buildCodeDetails(code, language));
  wrap.append(figure);
  parent.append(wrap);
  const componentName = componentForSlug(slug);
  if (componentName) applyDocsLayout(figure, componentName);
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
  const apiName = (componentName === "Tooltip" || componentName === "HoverCard") ? "Popover" : componentName;
  const api = (uiLibrary as Record<string, unknown>)[apiName] as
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
    if (componentName === "Slider") {
      container.querySelectorAll<HTMLElement>(".stack").forEach((wrap) => {
        const slider = wrap.querySelector<HTMLElement>(".slider");
        const out = wrap.querySelector<HTMLElement>("[data-slider-value]");
        if (!slider || !out) return;
        slider.addEventListener("sliderchange", (e: Event) => {
          const detail = (e as CustomEvent<{ values: number[] }>).detail;
          if (detail?.values) out.textContent = detail.values.join(", ");
        });
      });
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

type ExampleOption = { id: string; label: string; kind: "featured" | "case"; caseIndex?: number };

const buildExamplePicker = (
  previewHost: HTMLElement,
  options: ExampleOption[],
  onSelect: (id: string) => void,
): { body: HTMLElement; select: HTMLSelectElement } => {
  previewHost.replaceChildren();
  const pickerHost = previewHost.closest("section")?.querySelector<HTMLElement>("#generic-example-picker");
  if (pickerHost) pickerHost.replaceChildren();

  const wrapper = document.createElement("div");
  wrapper.className = "native-select-wrapper";
  wrapper.style.minWidth = "min(calc(var(--u) * 56), 100%)";
  const select = document.createElement("select");
  select.className = "native-select";
  select.setAttribute("aria-label", "Select example");
  for (const opt of options) {
    const o = document.createElement("option");
    o.value = opt.id;
    o.textContent = opt.label;
    select.append(o);
  }
  wrapper.append(select);
  (pickerHost ?? previewHost).append(wrapper);

  const body = document.createElement("div");
  body.className = "stack";
  body.style.gap = "var(--spacing-8)";
  previewHost.append(body);
  select.addEventListener("change", () => onSelect(select.value));
  return { body, select };
};

type DocsLayout = {
  overflow?: "visible" | "auto" | "hidden";
  stageMinHeight?: string;
  stageMaxHeight?: string;
  stageAlign?: "center" | "start";
  contentMaxWidth?: string;
};

const DOC_LAYOUT: Record<string, DocsLayout> = {
  Select: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 56)" },
  NativeSelect: { overflow: "visible", stageAlign: "start" },
  Combobox: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 56)" },
  DropdownMenu: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 48)" },
  ContextMenu: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 48)" },
  Popover: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 48)" },
  Tooltip: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 32)" },
  HoverCard: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 48)" },
  Command: { overflow: "visible", stageAlign: "start" },
  DatePicker: { overflow: "visible", stageAlign: "start", stageMinHeight: "calc(var(--u) * 72)" },
  Dialog: { overflow: "visible", stageAlign: "start" },
  Modal: { overflow: "visible", stageAlign: "start" },
  Sheet: { overflow: "visible", stageAlign: "start" },
  ScrollArea: { stageMaxHeight: "calc(var(--u) * 56)", overflow: "auto" },
  Table: { contentMaxWidth: "100%" },
  DataTable: { contentMaxWidth: "100%" },
  Chart: { contentMaxWidth: "100%" },
  Carousel: { contentMaxWidth: "100%" },
  CodeBlock: { contentMaxWidth: "100%" },
  Mermaid: { contentMaxWidth: "100%" },
};

const applyDocsLayout = (preview: HTMLElement, componentName: string): void => {
  const layout = DOC_LAYOUT[componentName];
  if (!layout) return;
  if (layout.overflow === "visible") {
    preview.style.overflow = "visible";
  } else if (layout.overflow === "auto") {
    preview.style.overflow = "auto";
  }
  const stage = preview.querySelector<HTMLElement>(".preview-stage");
  if (stage) {
    if (layout.overflow === "visible") stage.style.overflow = "visible";
    if (layout.stageMinHeight) stage.style.minHeight = layout.stageMinHeight;
    if (layout.stageMaxHeight) stage.style.maxHeight = layout.stageMaxHeight;
    if (layout.stageAlign === "start") {
      stage.style.placeItems = "start";
      stage.style.alignContent = "start";
    }
  }
  if (layout.contentMaxWidth) {
    preview.querySelectorAll<HTMLElement>(".preview-stage > .container").forEach((el) => {
      el.style.maxWidth = layout.contentMaxWidth!;
      el.style.width = "100%";
    });
  }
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

  const overviewFigure = overviewHostEl.closest<HTMLElement>(".preview");
  if (overviewFigure) applyDocsLayout(overviewFigure, componentName);

  const cases = NATIVE_SPECS.matrix[componentName];
  if (!cases?.length) {
    overviewHostEl.dataset.fwError = "missing-matrix";
    previewHost.dataset.fwError = "missing-matrix";
    overviewHostEl.innerHTML = `<span class="caption">Missing matrix cases for ${escapeHtml(componentName)}.</span>`;
    previewHost.innerHTML = `<span class="caption">Missing matrix cases for ${escapeHtml(componentName)}.</span>`;
    return;
  }

  const overviewCases = cases.filter((c) => c.kind !== "example" && !(componentName === "Empty" && c.title === "with actions"));

  const language = framework === "react" ? "jsx" : "html";
  const codeFor = (c: MatrixCase): string =>
    framework === "vanilla" ? c.vanilla.code : framework === "react" ? c.react.code : c.svelte.code;

  const exampleCases = (() => {
    const base = cases.find((c) => c.kind === "base" || c.id === "base");
    const props = cases.filter((c) => c.kind === "prop");
    const extras = cases.filter((c) => c.kind === "example");
    const picked: MatrixCase[] = [];
    if (base) picked.push(base);

    if (componentName === "Chart") {
      for (const c of cases) {
        if (!picked.some((p) => p.id === c.id)) picked.push(c);
      }
      return picked;
    }

    const EXAMPLE_BASE_ONLY = new Set(["Stack", "Center", "Grid", "Separator", "ScrollArea", "Label", "Callout", "Button", "Field", "Input", "Textarea", "Checkbox", "Radio", "Switch", "Slider", "Select", "NativeSelect", "Calendar", "Combobox", "ToggleGroup", "Badge", "Avatar", "Progress", "Skeleton", "Spinner", "Toast", "MetricCard"]);
    if (EXAMPLE_BASE_ONLY.has(componentName)) {
      return picked.length ? picked : cases.slice(0, 1);
    }

    // Keep behavioral prop examples, but avoid long repetitive lists.
    for (const c of props) {
      if (picked.length >= 5) break;
      picked.push(c);
    }
    for (const c of extras) {
      if (picked.length >= 6) break;
      if (!picked.some((p) => p.id === c.id)) picked.push(c);
    }
    // If there are no prop cases, keep one representative non-base case when it adds clarity.
    if (props.length === 0 && extras.length === 0) {
      const alt = cases.find((c) => c.id !== base?.id);
      if (alt && !picked.some((p) => p.id === alt.id)) picked.push(alt);
    }
    if (componentName === "Empty") {
      for (const c of cases) {
        if (!picked.some((p) => p.id === c.id)) picked.push(c);
      }
    }
    return picked.length ? picked : cases.slice(0, 1);
  })();

  const STACK_OVERVIEW_COMPONENTS = new Set([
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
    "Sheet",
    "Dialog",
    "Modal",
    "Command",
    "ContextMenu",
    "DropdownMenu",
    "HoverCard",
    "Popover",
    "Tooltip",
    "Toast",
  ]);
  const LARGE_GRID_COMPONENTS = new Set([
    "Button",
    "Badge",
    "Input",
    "Textarea",
    "Select",
    "NativeSelect",
    "Combobox",
    "Field",
    "MetricCard",
    "Item",
    "Empty",
    "Callout",
    "Attachment",
    "Breadcrumb",
    "Pagination",
    "ToggleGroup",
    "Slider",
    "Progress",
  ]);
  const overviewLayoutClass = STACK_OVERVIEW_COMPONENTS.has(componentName)
    ? "stack container"
    : "grid container";
  const overviewGridMin = STACK_OVERVIEW_COMPONENTS.has(componentName)
    ? null
    : LARGE_GRID_COMPONENTS.has(componentName)
      ? "calc(var(--u) * 56)"
      : "calc(var(--u) * 40)";

  if (framework === "vanilla") {
    if (componentName === "Button") {
      const variants = [
        { label: "Default", cls: "btn" },
        { label: "Action", cls: "btn btn-action" },
        { label: "Ghost", cls: "btn btn-ghost" },
        { label: "Destructive", cls: "btn btn-destructive" },
        { label: "Link", cls: "btn btn-link" },
      ];
      const sizes = [
        { label: "sm", cls: "btn-sm" },
        { label: "md", cls: "" },
        { label: "lg", cls: "btn-lg" },
      ];
      const iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>';
      const table = document.createElement("table");
      table.className = "docs-matrix-table";
      table.innerHTML = `<thead><tr><th style="text-align:left">Variant</th>${sizes.map(s=>`<th style="text-align:center">${s.label}</th>`).join("")}</tr></thead>
      <tbody>${variants.map(v=>`<tr><td style="text-align:left">${v.label}</td>${sizes.map(s=>`<td style="text-align:center"><button type="button" class="${[v.cls,s.cls].filter(Boolean).join(" ")}">Button</button></td>`).join("")}</tr>`).join("")}
      <tr><td style="text-align:left">Icon</td>${sizes.map(s=>`<td style="text-align:center"><button type="button" class="${["btn","btn-icon",s.cls].filter(Boolean).join(" ")}" aria-label="Search">${iconSvg}</button></td>`).join("")}</tr>
      </tbody>`;
      const extras = document.createElement("div");
      extras.className = "stack";
      extras.style.marginTop = "var(--spacing-6)";
      extras.innerHTML = `<span class="caption">Layouts</span>
        <div class="cluster" style="gap: var(--spacing-3); align-items:flex-start; flex-wrap:wrap;">
          <button type="button" class="btn btn-block">Block</button>
          <button type="button" class="btn btn-between" style="min-width:14rem"><span>Label</span><span aria-hidden="true">→</span></button>
          <button type="button" class="btn btn-start" style="min-width:10rem"><span aria-hidden="true">←</span><span>Back</span></button>
        </div>`;
      overviewHostEl.replaceChildren(table, extras);
      overviewHostEl.dataset.fwMounted = "vanilla";
      overviewHostEl.dataset.caseCount = String(overviewCases.length);
    } else {
    const overviewContainer = document.createElement("div");
    overviewContainer.className = overviewLayoutClass;
    if (overviewGridMin) overviewContainer.style.setProperty("--grid-min-column-width", overviewGridMin);
    overviewHostEl.replaceChildren(overviewContainer);
    for (const c of overviewCases) {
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
    }

    const options: ExampleOption[] = [];
    exampleCases.forEach((c, i) => options.push({ id: c.id, label: c.title, kind: "case", caseIndex: i }));
    const { body: exampleBody } = buildExamplePicker(previewHost, options, (id) => renderVanillaExample(id));
    const renderVanillaExample = (id: string): void => {
      exampleBody.replaceChildren();
      const c = cases.find((x) => x.id === id) ?? exampleCases[0] ?? cases[0];
      if (c) {
        const liveHost = buildExampleFigure(exampleBody, c.title, c.vanilla.code, "html", slug, c.id);
        liveHost.innerHTML = c.vanilla.html;
        initVanillaContainer(liveHost, componentName);
      }
      CodeBlock.init(exampleBody);
      Preview.init(exampleBody);
      window.dispatchEvent(new Event("resize"));
    };
    renderVanillaExample(options[0]?.id ?? exampleCases[0]?.id ?? cases[0]?.id ?? "base");
    previewHost.dataset.fwMounted = "vanilla";
    previewHost.dataset.caseCount = String(cases.length);
    CodeBlock.init(overviewHostEl);
    return;
  }

  if (framework === "react") {
    const [{ createRoot }, React] = await Promise.all([import("react-dom/client"), import("react")]);
    if (generation !== exampleGeneration) return;

    if (componentName === "Button") {
      const { Button: Btn } = await import("ui-library/react");
      const variants = [
        { label: "Default", props: {} },
        { label: "Action", props: { variant: "action" } },
        { label: "Ghost", props: { variant: "ghost" } },
        { label: "Destructive", props: { variant: "destructive" } },
        { label: "Link", props: { variant: "link" } },
      ];
      const sizes = [
        { label: "sm", props: { size: "sm" } },
        { label: "md", props: {} },
        { label: "lg", props: { size: "lg" } },
      ];
      const table = document.createElement("table");
      table.className = "docs-matrix-table";
      table.innerHTML = `<thead><tr><th style="text-align:left">Variant</th>${sizes.map(s=>`<th style="text-align:center">${s.label}</th>`).join("")}</tr></thead><tbody>${variants.map(v=>`<tr><td style="text-align:left">${v.label}</td>${sizes.map(()=>`<td style="text-align:center"></td>`).join("")}</tr>`).join("")}<tr><td style="text-align:left">Icon</td>${sizes.map(()=>`<td style="text-align:center"></td>`).join("")}</tr></tbody>`;
      const extras = document.createElement("div");
      extras.className = "stack";
      extras.style.marginTop = "var(--spacing-6)";
      extras.innerHTML = `<span class="caption">Layouts</span><div class="cluster" style="gap: var(--spacing-3); align-items:flex-start; flex-wrap:wrap;"></div>`;
      overviewHostEl.replaceChildren(table, extras);
      const rows = [...table.querySelectorAll("tbody tr")];
      rows.forEach((row, vi) => {
        const cells = [...row.querySelectorAll("td")].slice(1);
        cells.forEach((cell, si) => {
          const root = createRoot(cell);
          const isIconRow = vi === variants.length;
          const props = isIconRow
            ? { icon: true, "aria-label": "Search", ...(sizes[si].props as any) }
            : { ...(variants[vi].props as any), ...(sizes[si].props as any) };
          const children = isIconRow
            ? React.createElement("svg", { viewBox:"0 0 24 24", fill:"none", stroke:"currentColor", strokeWidth:"2", strokeLinecap:"round", strokeLinejoin:"round", "aria-hidden":"true" }, React.createElement("circle",{cx:"11",cy:"11",r:"8"}), React.createElement("path",{d:"m21 21-4.35-4.35"}))
            : "Button";
          root.render(React.createElement(Btn as never, props as any, children));
          nativeCleanups.push(() => root.unmount());
        });
      });
      const extrasRow = extras.querySelector(".cluster")!;
      const mounts: [Record<string, unknown>, any][] = [
        [{ block: true }, "Block"],
        [{ between: true, style:{minWidth:"14rem"} }, [React.createElement("span",{key:"l"},"Label"), React.createElement("span",{key:"a","aria-hidden":"true"},"→")]],
        [{ start: true, style:{minWidth:"10rem"} }, [React.createElement("span",{key:"a","aria-hidden":"true"},"←"), React.createElement("span",{key:"l"},"Back")]],
      ];
      for (const [props, children] of mounts) {
        const hostEl = document.createElement("div");
        if ((props as any).block) hostEl.style.width = "100%";
        extrasRow.append(hostEl);
        const root = createRoot(hostEl);
        root.render(React.createElement(Btn as never, props as any, children));
        nativeCleanups.push(() => root.unmount());
      }
      overviewHostEl.dataset.fwMounted = "react";
      overviewHostEl.dataset.caseCount = String(overviewCases.length);
    } else {
    const overviewContainer = document.createElement("div");
    overviewContainer.className = overviewLayoutClass;
    if (overviewGridMin) overviewContainer.style.setProperty("--grid-min-column-width", overviewGridMin);
    overviewHostEl.replaceChildren(overviewContainer);
    for (const c of overviewCases) {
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
    }

    const options: ExampleOption[] = [];
    const featured = REACT_EXAMPLES[slug];
    const EXAMPLE_BASE_ONLY_SET = new Set(["Stack", "Center", "Grid", "Separator", "ScrollArea", "Label", "Callout", "Button", "Field", "Input", "Textarea", "Checkbox", "Radio", "Switch", "Slider", "Select", "NativeSelect", "Calendar", "Combobox", "ToggleGroup", "Badge", "Avatar", "Progress", "Skeleton", "Spinner", "Toast", "MetricCard"]);
    if (featured && !EXAMPLE_BASE_ONLY_SET.has(componentName)) options.push({ id: "__featured__", label: `${featured.title} (Featured)`, kind: "featured" });
    exampleCases.forEach((c, i) => options.push({ id: c.id, label: c.title, kind: "case", caseIndex: i }));
    let selectionCleanups: Array<() => void> = [];
    const { body: exampleBody } = buildExamplePicker(previewHost, options, (id) => renderReactExample(id));
    const cleanupSelection = (): void => {
      for (const fn of selectionCleanups) {
        try { fn(); } catch { /* already unmounted */ }
      }
      selectionCleanups = [];
    };
    const renderReactExample = (id: string): void => {
      cleanupSelection();
      exampleBody.replaceChildren();
      if (id === "__featured__" && featured) {
        const liveHost = buildExampleFigure(exampleBody, `${featured.title} (Featured)`, featured.code, "jsx", slug);
        const root = createRoot(liveHost);
        root.render(featured.render());
        selectionCleanups.push(() => root.unmount());
      } else {
        const c = cases.find((x) => x.id === id) ?? cases[0];
        if (c) {
          const liveHost = buildExampleFigure(exampleBody, c.title, c.react.code, "jsx", slug, c.id);
          const root = createRoot(liveHost);
          root.render(renderAutoReactExample(componentName, c.react));
          selectionCleanups.push(() => root.unmount());
        }
      }
      CodeBlock.init(exampleBody);
    };
    renderReactExample(options[0]?.id ?? cases[0]?.id ?? "base");
    nativeCleanups.push(cleanupSelection);
    previewHost.dataset.fwMounted = "react";
    previewHost.dataset.caseCount = String(cases.length);
    CodeBlock.init(overviewHostEl);
    return;
  }

  // Svelte
  const [{ mount, unmount }, hostMod] = await Promise.all([
    import("svelte"),
    import("./SpecimenHost.svelte"),
  ]);
  if (generation !== exampleGeneration) return;
  const SpecimenHost = hostMod.default as never;

  if (componentName === "Button") {
    const variants = [
      { label: "Default", props: {} },
      { label: "Action", props: { variant: "action" } },
      { label: "Ghost", props: { variant: "ghost" } },
      { label: "Destructive", props: { variant: "destructive" } },
      { label: "Link", props: { variant: "link" } },
    ];
    const sizes = [
      { label: "sm", props: { size: "sm" } },
      { label: "md", props: {} },
      { label: "lg", props: { size: "lg" } },
    ];
    const table = document.createElement("table");
    table.className = "docs-matrix-table";
    table.innerHTML = `<thead><tr><th style="text-align:left">Variant</th>${sizes.map(s=>`<th style="text-align:center">${s.label}</th>`).join("")}</tr></thead><tbody>${variants.map(v=>`<tr><td style="text-align:left">${v.label}</td>${sizes.map(()=>`<td style="text-align:center"></td>`).join("")}</tr>`).join("")}<tr><td style="text-align:left">Icon</td>${sizes.map(()=>`<td style="text-align:center"></td>`).join("")}</tr></tbody>`;
    const extras = document.createElement("div");
    extras.className = "stack";
    extras.style.marginTop = "var(--spacing-6)";
    extras.innerHTML = `<span class="caption">Layouts</span><div class="cluster" style="gap: var(--spacing-3); align-items:flex-start; flex-wrap:wrap;"></div>`;
    overviewHostEl.replaceChildren(table, extras);
    const rows = [...table.querySelectorAll("tbody tr")];
    rows.forEach((row, vi) => {
      const cells = [...row.querySelectorAll("td")].slice(1);
      cells.forEach((cell, si) => {
        const hostEl = document.createElement("div");
        cell.append(hostEl);
        const isIconRow = vi === variants.length;
        const props = isIconRow
          ? { icon: true, "aria-label": "Search", ...(sizes[si].props as any) }
          : { ...(variants[vi].props as any), ...(sizes[si].props as any) };
        const app = mount(SpecimenHost, { target: hostEl, props: { componentName, targetComponent: "Button", props, children: isIconRow ? null : "Button", html: null } });
        nativeCleanups.push(() => { void unmount(app); });
      });
    });
    const extrasRow = extras.querySelector(".cluster")!;
    const extraSpecs = [
      { props: { block: true }, children: "Block" },
      { props: { between: true, style: "min-width:14rem" }, children: "Label" },
      { props: { start: true, style: "min-width:10rem" }, children: "Back" },
    ];
    for (const spec of extraSpecs) {
      const hostEl = document.createElement("div");
      if ((spec.props as any).block) hostEl.style.width = "100%";
      extrasRow.append(hostEl);
      const app = mount(SpecimenHost, { target: hostEl, props: { componentName, targetComponent: "Button", props: spec.props, children: spec.children, html: null } });
      nativeCleanups.push(() => { void unmount(app); });
    }
    overviewHostEl.dataset.fwMounted = "svelte";
    overviewHostEl.dataset.caseCount = String(overviewCases.length);
  } else {
  const overviewContainer = document.createElement("div");
  overviewContainer.className = overviewLayoutClass;
  if (overviewGridMin) overviewContainer.style.setProperty("--grid-min-column-width", overviewGridMin);
  overviewHostEl.replaceChildren(overviewContainer);
  for (const c of overviewCases) {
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
  }

  const handPath = Object.keys(svelteExampleLoaders).find(
    (key) => isHandSveltePath(key) && nativeSlugOf(key) === slug,
  );
  let featuredSvelte: { Component: unknown; source: string } | null = null;
  if (handPath) {
    const [mod, source] = await Promise.all([
      svelteExampleLoaders[handPath]() as Promise<Record<string, unknown>>,
      svelteExampleSources[handPath]().catch(() => ""),
    ]);
    if (generation !== exampleGeneration) return;
    if (mod.default) featuredSvelte = { Component: mod.default, source: String(source).trim() };
  }

  const options: ExampleOption[] = [];
  const EXAMPLE_BASE_ONLY_SET2 = new Set(["Stack", "Center", "Grid", "Separator", "ScrollArea", "Label", "Callout", "Button", "Field", "Input", "Textarea", "Checkbox", "Radio", "Switch", "Slider", "Select", "NativeSelect", "Calendar", "Combobox", "ToggleGroup", "Badge", "Avatar", "Progress", "Skeleton", "Spinner", "Toast", "MetricCard"]);
  if (featuredSvelte && !EXAMPLE_BASE_ONLY_SET2.has(componentName)) options.push({ id: "__featured__", label: `${componentName} (Featured)`, kind: "featured" });
  exampleCases.forEach((c, i) => options.push({ id: c.id, label: c.title, kind: "case", caseIndex: i }));
  let selectionCleanups: Array<() => void> = [];
  const { body: exampleBody } = buildExamplePicker(previewHost, options, (id) => { void renderSvelteExample(id); });
  const cleanupSelection = (): void => {
    for (const fn of selectionCleanups) {
      try { fn(); } catch { /* already unmounted */ }
    }
    selectionCleanups = [];
  };
  const renderSvelteExample = async (id: string): Promise<void> => {
    cleanupSelection();
    exampleBody.replaceChildren();
    if (id === "__featured__" && featuredSvelte) {
      const liveHost = buildExampleFigure(exampleBody, `${componentName} (Featured)`, featuredSvelte.source, "svelte", slug);
      const app = mount(featuredSvelte.Component as never, { target: liveHost });
      selectionCleanups.push(() => { void unmount(app); });
    } else {
      const c = cases.find((x) => x.id === id) ?? cases[0];
      if (c) {
        const liveHost = buildExampleFigure(exampleBody, c.title, c.svelte.code, "svelte", slug, c.id);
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
        selectionCleanups.push(() => { void unmount(app); });
      }
    }
    CodeBlock.init(exampleBody);
  };
  await renderSvelteExample(options[0]?.id ?? cases[0]?.id ?? "base");
  nativeCleanups.push(cleanupSelection);
  previewHost.dataset.fwMounted = "svelte";
  previewHost.dataset.caseCount = String(cases.length);
  CodeBlock.init(overviewHostEl);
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
  Sidebar.init(root);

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
  const syncSidebarButtons = (): void => {
    const expanded = isMobile()
      ? document.body.hasAttribute("data-sidebar-open")
      : !document.body.hasAttribute("data-sidebar-collapsed");
    root.querySelector("#docs-collapse")?.setAttribute("aria-expanded", String(expanded));
    root.querySelector("#docs-collapse")?.setAttribute("aria-label", expanded ? "Collapse sidebar" : "Expand sidebar");
    root.querySelector("#docs-menu-toggle")?.setAttribute("aria-expanded", String(expanded));
  };
  const toggleSidebar = (): void => {
    if (isMobile()) document.body.toggleAttribute("data-sidebar-open");
    else document.body.toggleAttribute("data-sidebar-collapsed");
    syncSidebarButtons();
  };
  root.querySelector("#docs-menu-toggle")?.addEventListener("click", toggleSidebar);
  root.querySelector("#docs-collapse")?.addEventListener("click", () => window.requestAnimationFrame(syncSidebarButtons));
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
