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

export type PaperAuthor = {
  name: string;
  role?: string;
};

export type PaperMetadata = {
  title: string;
  /** Optional continuation of the title, rendered in the secondary color inside the same heading. The consumer decides the split. */
  titleSecondary?: string;
  brand?: string;
  logo?: string;
  authors?: PaperAuthor[];
  publishedAt?: string;
  /** Ambient background accent color (hex). Defaults to the theme accent. */
  accent?: string;
};

/** Opt-in page control: start this section or block on a fresh page. */
export type PageBreakable = { pageBreakBefore?: boolean };

export type PaperHeadingBlock = PageBreakable & { type: "heading"; level: 2 | 3; text: string };
export type PaperParagraphBlock = PageBreakable & { type: "paragraph"; text: string };
export type PaperListBlock = PageBreakable & { type: "list"; ordered?: boolean; items: string[] };
export type PaperImageBlock = PageBreakable & { type: "image"; src: string; alt: string; caption?: string };
export type PaperChartBlock = PageBreakable & { type: "chart"; config: ChartConfig; caption?: string };
export type PaperCodeBlock = PageBreakable & { type: "code"; language: string; code: string; filename?: string; caption?: string };
export type PaperTableBlock = PageBreakable & {
  type: "table";
  headers: string[];
  rows: string[][];
  align?: Array<"left" | "right">;
  caption?: string;
};
export type PaperDividerBlock = PageBreakable & { type: "divider" };
/** Free-form HTML authored by the consumer, rendered exactly as given. */
export type PaperHtmlBlock = PageBreakable & { type: "html"; html: string };
export type PaperMermaidBlock = PageBreakable & { type: "mermaid"; code: string; title?: string; caption?: string };

export type PaperBlock =
  | PaperHeadingBlock
  | PaperParagraphBlock
  | PaperListBlock
  | PaperImageBlock
  | PaperTableBlock
  | PaperChartBlock
  | PaperCodeBlock
  | PaperDividerBlock
  | PaperHtmlBlock
  | PaperMermaidBlock;

export type PaperSection = PageBreakable & {
  id?: string;
  title?: string;
  children: Array<PaperBlock | PaperSection>;
};

/** Optional opening block between cover and sections: document
 *  title, lead paragraph, badges and byline. */
export type PaperHeader = {
  eyebrow?: string;
  title: string;
  lead?: string;
  badges?: string[];
  authors?: PaperAuthor[];
  publishedAt?: string;
};

export type PaperDocument = {
  metadata: PaperMetadata;
  header?: PaperHeader;
  /** Render an automatic contents tree of titled sections after the header. */
  toc?: boolean;
  sections: PaperSection[];
};

export type PaperApi = {
  /** Render a document model into a `.page` element. Peers (Chart, CodeBlock) still need their own init where applicable. */
  render(document: PaperDocument): HTMLElement;
  /** Render and append into a container. */
  mount(container: HTMLElement, document: PaperDocument): HTMLElement;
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

function renderCode(block: PaperCodeBlock): HTMLElement {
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

function renderImage(block: PaperImageBlock): HTMLElement {
  const img = h("img", "paper-image");
  img.src = block.src;
  img.alt = block.alt;
  return img;
}

// A captioned media block groups into a figure with its caption
// below; without a caption the media renders on its own.
function withCaption(media: HTMLElement, caption?: string): HTMLElement {
  if (!caption) return media;
  const figure = h("figure", "paper-figure");
  figure.append(media, h("figcaption", "caption", caption));
  return figure;
}

function renderBlock(block: PaperBlock): HTMLElement {
  const el = renderBlockContent(block);
  if (block.pageBreakBefore) el.style.breakBefore = "page";
  return el;
}

function renderBlockContent(block: PaperBlock): HTMLElement {
  switch (block.type) {
    case "heading": {
      const tag = block.level === 2 ? "h2" : "h3";
      return h(tag, `heading-${block.level}`, block.text);
    }
    case "paragraph":
      return h("p", "body", block.text);
    case "list": {
      const list = block.ordered ? h("ol", "detail") : h("ul", "detail");
      for (const item of block.items) list.append(h("li", undefined, item));
      return list;
    }
    case "image":
      return withCaption(renderImage(block), block.caption);
    case "table": {
      const wrap = h("div", "stack");
      wrap.style.gap = "var(--spacing-1)";
      const table = h("table", "table");
      const thead = h("thead");
      const headRow = h("tr");
      block.headers.forEach((header, i) => {
        const th = h("th", "table-head", header);
        th.scope = "col";
        if (block.align?.[i] === "right") th.dataset.numeric = "";
        headRow.append(th);
      });
      thead.append(headRow);
      const tbody = h("tbody");
      for (const row of block.rows) {
        const tr = h("tr", "table-row");
        row.forEach((cell, i) => {
          const td = h("td", "table-cell", cell);
          if (block.align?.[i] === "right") td.dataset.numeric = "";
          tr.append(td);
        });
        tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.append(table);
      if (block.caption) wrap.append(h("p", "caption", block.caption));
      return wrap;
    }
    case "chart":
      return withCaption(Chart.create(block.config), block.caption);
    case "code":
      return withCaption(renderCode(block), block.caption);
    case "mermaid": {
      const host = h("div", "mermaid");
      host.append(h("pre", "mermaid-source", block.code));
      if (!block.title && !block.caption) return host;
      const figure = h("figure", "paper-figure");
      if (block.title) figure.append(h("h3", "paper-mermaid-title", block.title));
      figure.append(host);
      if (block.caption) figure.append(h("figcaption", "caption", block.caption));
      return figure;
    }
    case "divider":
      return h("hr", "separator");
    case "html": {
      const wrap = h("div", "paper-html");
      wrap.innerHTML = block.html;
      return wrap;
    }
  }
}

function renderSection(section: PaperSection, depth: number): HTMLElement {
  const el = h("section", "paper-section");
  if (section.id) el.id = section.id;
  if (section.title) {
    el.append(h(depth === 0 ? "h2" : "h3", depth === 0 ? "heading-2" : "heading-3", section.title));
  }
  for (const child of section.children) {
    el.append("type" in child ? renderBlock(child) : renderSection(child, depth + 1));
  }
  if (section.pageBreakBefore) el.style.breakBefore = "page";
  return el;
}

function renderCover(metadata: PaperMetadata): HTMLElement {
  const cover = h("section", "pdf-cover");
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
  // titleSecondary, when present, continues it in secondary color
  // within the same heading.
  const titleEl = h("h1", "pdf-cover-title");
  titleEl.textContent = metadata.title;
  if (metadata.titleSecondary) {
    titleEl.append(document.createTextNode(metadata.title.endsWith(":") ? " " : ": "));
    titleEl.append(h("span", "pdf-cover-title-secondary", metadata.titleSecondary));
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

function renderHeader(header: PaperHeader): HTMLElement {
  const el = h("header", "paper-header");
  if (header.eyebrow) el.append(h("span", "paper-header-eyebrow", header.eyebrow));
  el.append(h("h2", "heading-2 paper-header-title", header.title));
  if (header.lead) el.append(h("p", "detail", header.lead));
  if (header.badges?.length) {
    const row = h("div", "paper-header-badges");
    for (const badge of header.badges) row.append(h("span", "badge", badge));
    el.append(row);
  }
  const byline: string[] = [];
  if (header.authors?.length) {
    byline.push(
      header.authors.map((a) => (a.role ? `${a.name} (${a.role})` : a.name)).join(", "),
    );
  }
  if (header.publishedAt) byline.push(header.publishedAt);
  if (byline.length) el.append(h("p", "caption", byline.join(" · ")));
  return el;
}

function renderToc(root: HTMLElement, lang: Language): HTMLElement {
  type Entry = { depth: number; title: string; id: string };
  const entries: Entry[] = [];
  let counter = 0;
  for (const el of root.querySelectorAll<HTMLElement>(".paper-section")) {
    if (!el.id) el.id = `sec-${++counter}`;
    const titleEl = el.querySelector<HTMLElement>(":scope > h2, :scope > h3");
    if (!titleEl?.textContent) continue;
    let depth = 0;
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (p.classList.contains("paper-section")) depth += 1;
    }
    entries.push({ depth, title: titleEl.textContent, id: el.id });
  }

  const nav = h("nav", "paper-toc");
  nav.append(h("h2", "heading-2 paper-toc-title", t("paper.contents", lang)));
  let i = 0;
  const buildList = (depth: number): HTMLUListElement => {
    const ul = h("ul", "paper-toc-list");
    while (i < entries.length) {
      const entry = entries[i];
      if (entry.depth < depth) break;
      if (entry.depth > depth) {
        const nested = buildList(entry.depth);
        ul.lastElementChild?.append(nested);
        continue;
      }
      const item = h("li", "paper-toc-item");
      const link = h("a", "paper-toc-link", entry.title);
      link.href = `#${entry.id}`;
      item.append(link);
      ul.append(item);
      i += 1;
    }
    return ul;
  };
  nav.append(buildList(0));
  return nav;
}

function render(document: PaperDocument): HTMLElement {
  const root = h("main", "page");
  root.append(renderCover(document.metadata));
  if (document.header) {
    root.append(renderHeader(document.header));
  }
  for (const section of document.sections) root.append(renderSection(section, 0));
  if (document.toc) {
    const nav = renderToc(root, resolveLocale(root).language);
    const first = root.querySelector(".paper-section");
    if (first) first.before(nav);
    else root.append(nav);
  }
  // Peers initialize with the render: code highlighting and diagram
  // rendering need no extra consumer calls (manual init stays a no-op).
  CodeBlock.init(root);
  Mermaid.init(root);
  return root;
}

function mount(container: HTMLElement, document: PaperDocument): HTMLElement {
  const el = render(document);
  container.append(el);
  return el;
}

export const Paper: PaperApi = { render, mount };
