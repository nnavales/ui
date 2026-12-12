import { AmbientBackground } from "../ambient-background/ambient-background.js";
import { Chart, type ChartConfig } from "../chart/chart.js";
import { t } from "../../internal/i18n.js";
import { resolveLocale } from "../../internal/locale.js";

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
};

export type PaperHeadingBlock = { type: "heading"; level: 1 | 2 | 3; text: string };
export type PaperParagraphBlock = { type: "paragraph"; text: string };
export type PaperListBlock = { type: "list"; ordered?: boolean; items: string[] };
export type PaperImageBlock = { type: "image"; src: string; alt: string; caption?: string };
export type PaperChartBlock = { type: "chart"; config: ChartConfig };
export type PaperCodeBlock = { type: "code"; language: string; code: string; filename?: string };
export type PaperFigureBlock = {
  type: "figure";
  caption?: string;
  media: PaperImageBlock | PaperChartBlock | PaperCodeBlock;
};
export type PaperTableBlock = {
  type: "table";
  headers: string[];
  rows: string[][];
  align?: Array<"left" | "right">;
  caption?: string;
};
export type PaperQuoteBlock = { type: "quote"; text: string; cite?: string };
export type PaperCalloutBlock = { type: "callout"; text: string };
export type PaperDividerBlock = { type: "divider" };

export type PaperBlock =
  | PaperHeadingBlock
  | PaperParagraphBlock
  | PaperListBlock
  | PaperImageBlock
  | PaperFigureBlock
  | PaperTableBlock
  | PaperChartBlock
  | PaperQuoteBlock
  | PaperCodeBlock
  | PaperCalloutBlock
  | PaperDividerBlock;

export type PaperSection = {
  id?: string;
  title?: string;
  description?: string;
  children: Array<PaperBlock | PaperSection>;
};

export type PaperDocument = {
  metadata: PaperMetadata;
  sections: PaperSection[];
  backmatter?: PaperBlock[];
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

function renderBlock(block: PaperBlock): HTMLElement {
  switch (block.type) {
    case "heading": {
      const tag = block.level === 1 ? "h1" : block.level === 2 ? "h2" : "h3";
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
      return renderImage(block);
    case "figure": {
      const figure = h("figure", "paper-figure");
      figure.append(renderBlock(block.media));
      if (block.caption) figure.append(h("figcaption", "caption", block.caption));
      return figure;
    }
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
      return Chart.create(block.config);
    case "quote": {
      const quote = h("blockquote", "paper-quote", block.text);
      if (block.cite) quote.append(h("cite", undefined, block.cite));
      return quote;
    }
    case "code":
      return renderCode(block);
    case "callout": {
      const aside = h("aside", "paper-callout");
      aside.append(h("p", "body", block.text));
      return aside;
    }
    case "divider":
      return h("hr", "separator");
  }
}

function renderSection(section: PaperSection, depth: number): HTMLElement {
  const el = h("section", "paper-section");
  if (section.id) el.id = section.id;
  if (section.title) {
    el.append(h(depth === 0 ? "h2" : "h3", depth === 0 ? "heading-2" : "heading-3", section.title));
  }
  if (section.description) el.append(h("p", "detail", section.description));
  for (const child of section.children) {
    el.append("type" in child ? renderBlock(child) : renderSection(child, depth + 1));
  }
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
  const ambient = AmbientBackground.create({ className: "pdf-cover-ambient" });
  cover.prepend(ambient);
  AmbientBackground.init(cover);
  return cover;
}

function render(document: PaperDocument): HTMLElement {
  const root = h("main", "page");
  root.append(renderCover(document.metadata));
  for (const section of document.sections) root.append(renderSection(section, 0));
  for (const block of document.backmatter ?? []) root.append(renderBlock(block));
  return root;
}

function mount(container: HTMLElement, document: PaperDocument): HTMLElement {
  const el = render(document);
  container.append(el);
  return el;
}

export const Paper: PaperApi = { render, mount };
