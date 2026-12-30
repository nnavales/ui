import { AmbientBackground } from "../ambient-background/ambient-background.js";
import { CodeBlock } from "../code-block/code-block.js";
import { Mermaid } from "../mermaid/mermaid.js";
import { Chart, type ChartConfig } from "../chart/chart.js";
import { t } from "../../internal/i18n.js";
import { resolveLocale, type Language } from "../../internal/locale.js";

/**
 * Structural document model. The consumer supplies content only;
 * presentation (type scale, spacing, margins) lives in CSS layers.
 */

export type DocAuthor = {
  name: string;
  role?: string;
};

export type DocMetadata = {
  /** Optional continuation of the cover title, rendered in the secondary color inside the same heading. The consumer decides the split. */
  subtitle?: string;
  brand?: string;
  logo?: string;
  authors?: DocAuthor[];
  publishedAt?: string;
  /** Additional string key-values (DOI, series, team...). Shown as-is in the web copy metadata panel, in insertion order. */
  extra?: Record<string, string>;
  /** Ambient background accent color (hex or var(--accent-*) token). Defaults to the theme accent. */
  accent?: string;
};

/** Opt-in page control: start this section or block on a fresh page. */
export type PageBreakable = { pageBreakBefore?: boolean };

export type DocHeadingBlock = PageBreakable & { type: "heading"; level: 2 | 3; text: string };
export type DocParagraphBlock = PageBreakable & { type: "paragraph"; text: string };
export type DocListBlock = PageBreakable & { type: "list"; ordered?: boolean; items: string[] };
export type DocImageBlock = PageBreakable & { type: "image"; src: string; alt: string; title?: string; caption?: string };
export type DocChartBlock = PageBreakable & { type: "chart"; config: ChartConfig; title?: string; caption?: string };
export type DocCodeBlock = PageBreakable & { type: "code"; language: string; code: string; filename?: string; title?: string; caption?: string };
export type DocTableBlock = PageBreakable & {
  type: "table";
  title?: string;
  headers: string[];
  rows: string[][];
  align?: Array<"left" | "right">;
  caption?: string;
};
export type DocDividerBlock = PageBreakable & { type: "divider" };
/** Free-form HTML authored by the consumer, rendered exactly as given. */
export type DocHtmlBlock = PageBreakable & { type: "html"; html: string; caption?: string; title?: string };
export type DocMermaidBlock = PageBreakable & { type: "mermaid"; code: string; title?: string; caption?: string };

export type DocBlock =
  | DocHeadingBlock
  | DocParagraphBlock
  | DocListBlock
  | DocImageBlock
  | DocTableBlock
  | DocChartBlock
  | DocCodeBlock
  | DocDividerBlock
  | DocHtmlBlock
  | DocMermaidBlock;

export type DocSection = PageBreakable & {
  id?: string;
  title?: string;
  children: Array<DocBlock | DocSection>;
};

/** Required opening block between cover and sections. Its title is
 *  the document title everywhere, including the print cover. */
export type DocHeader = {
  kicker?: string;
  title: string;
  intro?: string;
  badges?: string[];
};

export type DocDocument = {
  metadata?: DocMetadata;
  header: DocHeader;
  sections: DocSection[];
};

export type DocApi = {
  /** Render a document model into a `.page` element. Peers (Chart, CodeBlock) still need their own init where applicable. */
  render(document: DocDocument): HTMLElement;
  /** Render and append into a container. */
  mount(container: HTMLElement, document: DocDocument): HTMLElement;
};

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Inline links in text fields: [label](https://… | mailto:… | #anchor).
// Anything else stays literal text; labels render as plain text nodes.
function richText(parent: HTMLElement, text: string): void {
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|#[^\s)]*)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parent.append(document.createTextNode(text.slice(last, match.index)));
    const link = h("a", undefined, match[1]);
    link.href = match[2];
    parent.append(link);
    last = match.index + match[0].length;
  }
  if (last < text.length) parent.append(document.createTextNode(text.slice(last)));
  if (!parent.childNodes.length) parent.textContent = text;
}

function renderCode(block: DocCodeBlock): HTMLElement {
  const wrap = h("div", "code-block");
  const header = h("div", "code-block-header");
  header.append(h("span", "code-block-filename", block.filename ?? block.language));
  const copy = h("button", "code-block-copy");
  copy.type = "button";
  header.append(copy);
  const pre = h("pre", "code-block-content");
  pre.append(h("code", `language-${block.language}`, block.code));
  wrap.append(header, pre);
  return wrap;
}

function renderImage(block: DocImageBlock): HTMLElement {
  const img = h("img", "doc-image");
  img.src = block.src;
  img.alt = block.alt;
  return img;
}

// A media block groups into a figure with its optional title and
// caption; without either it renders on its own.
function withCaption(media: HTMLElement, caption?: string, title?: string): HTMLElement {
  if (!caption && !title) return media;
  const figure = h("figure", "doc-figure");
  if (title) figure.append(h("h3", "doc-figure-title", title));
  figure.append(media);
  if (caption) {
    const cap = h("figcaption", "caption");
    richText(cap, caption);
    figure.append(cap);
  }
  return figure;
}

// Series legend for chart blocks: an HTML strip between the chart and
// its caption, inside the figure, so the preset legend never paints
// over the plot. Only series-based presets with 2+ named series get
// one, and only when the config does not set `legend` itself. Colours
// mirror the chart exactly: series color, then palette, then the
// default categorical tokens.
const SERIES_LEGEND_PRESETS = new Set(["line", "area", "area-stacked", "bar", "bar-grouped", "bar-stacked", "bar-horizontal-stacked", "scatter", "bubble", "radar", "waterfall", "regression"]);
const LEGEND_SWATCHES = ["var(--accent-blue)", "var(--accent-lilac)", "var(--accent-rose)", "var(--accent-red)", "var(--accent-orange)", "var(--accent-yellow)", "var(--accent-green)", "var(--accent-cyan)", "var(--accent-sky)"];
const LEGEND_TOKEN_VARS: Record<string, string> = {
  rose: "--accent-rose", blue: "--accent-blue", sky: "--accent-sky", cyan: "--accent-cyan",
  green: "--accent-green", lilac: "--accent-lilac", yellow: "--accent-yellow", orange: "--accent-orange",
  red: "--accent-red", chart1: "--accent-blue", chart2: "--accent-lilac", chart3: "--accent-rose",
  chart4: "--accent-red", chart5: "--accent-orange", chart6: "--accent-yellow", chart7: "--accent-green",
  chart8: "--accent-cyan", chart9: "--accent-sky",
};

function chartLegend(config: ChartConfig): HTMLElement | null {
  const preset = (config as { preset?: unknown }).preset;
  if (typeof preset !== "string" || !SERIES_LEGEND_PRESETS.has(preset)) return null;
  const data = (config as { data?: unknown }).data;
  const rawSeries = (data as { series?: unknown } | null | undefined)?.series;
  if (!Array.isArray(rawSeries) || rawSeries.length < 2) return null;
  const rawPalette = (config as { palette?: unknown }).palette;
  const palette = Array.isArray(rawPalette) ? rawPalette.filter((c): c is string => typeof c === "string") : [];
  const items = rawSeries.map((entry, i) => {
    const s = (entry ?? {}) as { name?: unknown; color?: unknown };
    const name = typeof s.name === "string" ? s.name : "";
    const raw = typeof s.color === "string" && s.color ? s.color
      : palette.length ? palette[i % palette.length]
      : LEGEND_SWATCHES[i % LEGEND_SWATCHES.length];
    return { name, color: LEGEND_TOKEN_VARS[raw] ? `var(${LEGEND_TOKEN_VARS[raw]})` : raw };
  }).filter((item) => item.name);
  if (!items.length) return null;
  const el = h("div", "doc-chart-legend");
  el.setAttribute("aria-label", "Legend");
  for (const item of items) {
    const span = h("span", "doc-chart-legend-item");
    const swatch = h("span", "doc-chart-legend-sw");
    swatch.style.background = item.color;
    span.append(swatch, document.createTextNode(item.name));
    el.append(span);
  }
  return el;
}

function renderBlock(block: DocBlock): HTMLElement {
  const el = renderBlockContent(block);
  if (block.pageBreakBefore) el.style.breakBefore = "page";
  return el;
}

function renderBlockContent(block: DocBlock): HTMLElement {
  switch (block.type) {
    case "heading": {
      const tag = block.level === 2 ? "h2" : "h3";
      const el = h(tag, `heading-${block.level}`);
      richText(el, block.text);
      return el;
    }
    case "paragraph": {
      const el = h("p", "body");
      richText(el, block.text);
      return el;
    }
    case "list": {
      const list = block.ordered ? h("ol", "detail") : h("ul", "detail");
      for (const item of block.items) {
        const li = h("li");
        richText(li, item);
        list.append(li);
      }
      return list;
    }
    case "image":
      return withCaption(renderImage(block), block.caption, block.title);
    case "table": {
      const wrap = h("div", "stack");
      wrap.style.gap = "var(--spacing-1)";
      const table = h("table", "table");
      const thead = h("thead");
      const headRow = h("tr");
      block.headers.forEach((header, i) => {
        const th = h("th", "table-head");
        richText(th, header);
        th.scope = "col";
        if (block.align?.[i] === "right") th.dataset.numeric = "";
        headRow.append(th);
      });
      thead.append(headRow);
      const tbody = h("tbody");
      for (const row of block.rows) {
        const tr = h("tr", "table-row");
        row.forEach((cell, i) => {
          const td = h("td", "table-cell");
          richText(td, cell);
          if (block.align?.[i] === "right") td.dataset.numeric = "";
          tr.append(td);
        });
        tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.append(table);
      if (block.caption) {
        const cap = h("p", "caption");
        richText(cap, block.caption);
        wrap.append(cap);
      }
      if (!block.title) return wrap;
      const figure = h("figure", "doc-figure");
      figure.append(h("h3", "doc-figure-title", block.title), wrap);
      return figure;
    }
    case "chart": {
      // Fixed layout for print/web-copy consistency: chart + optional
      // legend strip + caption. Preset legend/controls are normalized.
      const config = { ...block.config, legend: false, controls: [], expand: false } as ChartConfig;
      const legendEl = chartLegend(config);
      const chartEl = Chart.create(config);
      if (!legendEl) return withCaption(chartEl, block.caption, block.title);
      const figure = h("figure", "doc-figure");
      if (block.title) figure.append(h("h3", "doc-figure-title", block.title));
      figure.append(chartEl, legendEl);
      if (block.caption) {
        const cap = h("figcaption", "caption");
        richText(cap, block.caption);
        figure.append(cap);
      }
      return figure;
    }
    case "code":
      return withCaption(renderCode(block), block.caption, block.title);
    case "mermaid": {
      const host = h("div", "mermaid");
      host.append(h("pre", "mermaid-source", block.code));
      if (!block.title && !block.caption) return host;
      const figure = h("figure", "doc-figure");
      if (block.title) figure.append(h("h3", "doc-figure-title", block.title));
      figure.append(host);
      if (block.caption) figure.append(h("figcaption", "caption", block.caption));
      return figure;
    }
    case "divider":
      return h("hr", "separator");
    case "html": {
      const wrap = h("div", "doc-html");
      wrap.innerHTML = block.html;
      if (!block.title && !block.caption) return wrap;
      const figure = h("figure", "doc-figure");
      if (block.title) figure.append(h("h3", "doc-figure-title", block.title));
      figure.append(wrap);
      if (block.caption) {
        const cap = h("figcaption", "caption");
        richText(cap, block.caption);
        figure.append(cap);
      }
      return figure;
    }
  }
}

function renderSection(section: DocSection, depth: number, path: string): HTMLElement {
  const el = h("section", "doc-section");
  // Sections without an explicit id still get a stable anchor
  // (sec-<path>) so internal links always have a target.
  el.id = section.id ?? `sec-${path}`;
  if (section.title) {
    const titleEl = h(depth === 0 ? "h2" : "h3", depth === 0 ? "heading-2" : "heading-3");
    richText(titleEl, section.title);
    el.append(titleEl);
  }
  section.children.forEach((child, index) => {
    el.append("type" in child ? renderBlock(child) : renderSection(child, depth + 1, `${path}-${index + 1}`));
  });
  if (section.pageBreakBefore) el.style.breakBefore = "page";
  return el;
}

function renderCover(metadata: DocMetadata, title: string): HTMLElement {
  const cover = h("section", "pdf-cover");
  if (metadata.extra && Object.keys(metadata.extra).length) {
    cover.setAttribute("data-metadata-extra", JSON.stringify(metadata.extra));
  }
  const content = h("div", "ambient-background-content pdf-cover-content");

  // Brand is either the logo or the wordmark, never both: a logo
  // takes precedence and the text mark is not rendered.
  if (metadata.logo || metadata.brand) {
    const brand = h("div", "pdf-cover-brand");
    if (metadata.logo) {
      const img = h("img", "pdf-cover-logo");
      img.src = metadata.logo;
      img.alt = "";
      brand.append(img);
    } else if (metadata.brand) {
      brand.append(h("span", "pdf-cover-mark", metadata.brand));
    }
    content.append(brand);
  }

  const main = h("div", "pdf-cover-main");
  // The consumer decides the split: title is the primary part and
  // subtitle, when present, continues it in secondary color
  // within the same heading.
  const titleEl = h("h1", "pdf-cover-title");
  titleEl.textContent = title;
  if (metadata.subtitle) {
    titleEl.append(document.createTextNode(title.endsWith(":") ? " " : ": "));
    titleEl.append(h("span", "pdf-cover-title-secondary", metadata.subtitle));
  }
  main.append(titleEl);
  main.append(h("hr", "pdf-cover-rule"));
  content.append(main);

  const lang = resolveLocale(cover).language;
  const metaGroup = (labelKey: string, valueClass: string, value: string): HTMLElement => {
    const group = h("div", "pdf-cover-meta-group");
    group.append(h("span", "pdf-cover-meta-label", t(labelKey, lang)));
    group.append(h("span", valueClass, value));
    return group;
  };

  if (metadata.publishedAt || metadata.authors?.length) {
    const meta = h("div", "pdf-cover-meta");
    if (metadata.publishedAt) {
      meta.append(metaGroup("pdfCover.published", "pdf-cover-date", metadata.publishedAt));
    }
    if (metadata.authors?.length) {
      const authorsGroup = h("div", "pdf-cover-meta-group pdf-cover-meta-authors");
      authorsGroup.append(h("span", "pdf-cover-meta-label", t("pdfCover.authors", lang)));
      for (const author of metadata.authors) {
        authorsGroup.append(
          h("span", "pdf-cover-authors", author.role ? `${author.name} (${author.role})` : author.name),
        );
      }
      meta.append(authorsGroup);
    }
    content.append(meta);
  }

  cover.append(content);
  // The ambient background comes with the cover: shader and grid
  // layers behind the content, default accent. Consumers can
  // recolor it afterwards via AmbientBackground.setAccent.
  const ambient = AmbientBackground.create({ accent: metadata.accent, className: "pdf-cover-ambient" });
  cover.prepend(ambient);
  AmbientBackground.init(cover);
  return cover;
}

function renderHeader(header: DocHeader): HTMLElement {
  const el = h("header", "doc-header");
  if (header.kicker) el.append(h("span", "doc-header-eyebrow", header.kicker));
  el.append(h("h2", "heading-2 doc-header-title", header.title));
  if (header.intro) {
    const intro = h("p", "detail");
    richText(intro, header.intro);
    el.append(intro);
  }
  if (header.badges?.length) {
    const row = h("div", "doc-header-badges");
    for (const badge of header.badges) row.append(h("span", "badge", badge));
    el.append(row);
  }
  return el;
}

function render(document: DocDocument): HTMLElement {
  const root = h("main", "page");
  const header = document.header ?? { title: "" };
  root.append(renderCover(document.metadata ?? {}, header.title));
  if (document.header) root.append(renderHeader(document.header));
  (document.sections ?? []).forEach((section, index) => {
    root.append(renderSection(section, 0, String(index + 1)));
  });
  // Peers initialize with the render: code highlighting and diagram
  // rendering need no extra consumer calls (manual init stays a no-op).
  CodeBlock.init(root);
  Mermaid.init(root);
  return root;
}

function mount(container: HTMLElement, document: DocDocument): HTMLElement {
  const el = render(document);
  container.append(el);
  return el;
}

export const Doc: DocApi = { render, mount };
