/* Build a multi-page component preview from the single-page showcase.
   The showcase (index.html) stays the single source of truth for demo markup;
   this script splits it into one standalone page per section and adds a shared
   sidebar, per-variant source markup and navigation.

   Usage: npm run docs:build  (or: node scripts/build-site.mjs) */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "preview");
const PAGES = path.join(OUT, "pages");
const ASSETS = path.join(OUT, "assets");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

const showcase = read("index.html");
const groups = JSON.parse(read("scripts/preview-groups.json")).groups;

const esc = (value) => String(value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (value) => String(value)
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
const strip = (value) => decode(String(value).replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();

/* ---------- parse the showcase ---------- */

const style = showcase.match(/<style>([\s\S]*?)<\/style>/)?.[1];
if (!style) throw new Error("index.html has no <style> block to reuse");

const parts = showcase.split(/(?=<section id="[^"]+" class="doc-section">)/);
const sections = parts.slice(1).map((part) => {
    const match = part.match(/^<section id="([^"]+)" class="doc-section">([\s\S]*?)<\/section>/);
    if (!match) return null;
    const [, id, inner] = match;
    const header = inner.match(/<header class="doc-head">([\s\S]*?)<\/header>/);
    const head = header?.[1] || "";
    const title = strip(head.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] || id);
    const description = strip(head.match(/<p class="type-caption">([\s\S]*?)<\/p>/)?.[1] || "");
    let content = inner.replace(header?.[0] || "", "").trim();

    const labels = [...content.matchAll(/<div class="doc-label"[^>]*>([\s\S]*?)<\/div>/g)]
        .map((label) => strip(label[1]));
    let labelIndex = 0;
    content = content.replace(/<div class="doc-label"/g,
        () => `<div class="doc-label" id="pv-label-${++labelIndex}"`);
    content = addSourceMarkup(content);

    return { id, title, description, content, labels };
}).filter(Boolean);

if (sections.length < 50) throw new Error(`Expected the full showcase, found ${sections.length} sections`);

const byId = new Map(sections.map((section) => [section.id, section]));
const groupOf = new Map();
for (const group of groups) for (const id of group.items) groupOf.set(id, group);

for (const section of sections) {
    if (!groupOf.has(section.id)) throw new Error(`No category group for section: ${section.id}`);
}
for (const group of groups) {
    for (const id of group.items) {
        if (!byId.has(id)) throw new Error(`Group ${group.id} references unknown section: ${id}`);
    }
}

/* Rewrite in-demo anchors so they jump to the matching component page. */
const linked = (html) => html.replace(/href="#([^"]+)"/g, (whole, target) =>
    byId.has(target) ? `href="${target}.html"` : whole);

/* ---------- add a collapsible source panel to every specimen ---------- */

function divClose(html, from) {
    let depth = 1;
    let cursor = from;
    while (cursor < html.length) {
        const open = html.indexOf("<div", cursor);
        const close = html.indexOf("</div>", cursor);
        if (close === -1) return html.length;
        if (open !== -1 && open < close) {
            depth += 1;
            cursor = open + 4;
        } else {
            depth -= 1;
            cursor = close + 6;
            if (depth === 0) return close;
        }
    }
    return html.length;
}

function addSourceMarkup(content) {
    const openings = [...content.matchAll(/<div class="specimen[^"]*">/g)].map((m) => {
        const start = m.index;
        const bodyStart = start + m[0].length;
        return { start, bodyStart, end: divClose(content, bodyStart) };
    });

    for (const block of openings.reverse()) {
        let demo = content.slice(block.bodyStart, block.end).trim();
        demo = demo.replace(/<div class="doc-label"[^>]*>[\s\S]*?<\/div>/, "");
        demo = demo.replace(/<(?:p|div) class="doc-note"[^>]*>[\s\S]*?<\/(?:p|div)>/g, "");
        demo = demo.trim();
        if (!demo) continue;

        const panel = `\n<details class="pv-markup">\n<summary>Show markup</summary>\n` +
            `<div class="pv-code-head"><span>HTML</span>` +
            `<button class="btn btn-ghost btn-sm" data-pv-copy type="button">Copy</button>` +
            `<span data-pv-copy-status role="status" hidden></span></div>\n` +
            `<pre class="pv-code"><code>${esc(demo)}</code></pre>\n</details>\n`;
        content = content.slice(0, block.end) + panel + content.slice(block.end);
    }
    return content;
}

/* ---------- scripts ---------- */

const scriptPaths = [...showcase.matchAll(/<script src="\.\/(components\/[^"]+\.js)"><\/script>/g)]
    .map((match) => match[1]);
const isPrism = (s) => s.includes("/vendor/prism-");
const isEcharts = (s) => s.includes("/vendor/echarts");
const isChart = (s) => s.startsWith("components/chart/") && !isEcharts(s);
const isCodeBlock = (s) => s.startsWith("components/code-block/") && !isPrism(s);

const coreScripts = scriptPaths.filter((s) => !isPrism(s) && !isEcharts(s) && !isChart(s) && !isCodeBlock(s));
const prismScripts = scriptPaths.filter((s) => isPrism(s) || isCodeBlock(s));
const chartScripts = scriptPaths.filter((s) => isEcharts(s) || isChart(s));
const afterMain = showcase.slice(showcase.indexOf("</main>"));
const inlineScripts = [...afterMain.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
if (inlineScripts.length !== 2) throw new Error(`Expected 2 inline showcase scripts, found ${inlineScripts.length}`);

const scriptTags = (list, prefix) => list
    .map((src) => `    <script src="${prefix}${src}"></script>`)
    .join("\n");
const inlineTags = (list) => list.map((body) => `    <script>\n${body}\n    </script>`).join("\n");

/* ---------- page shell ---------- */

function navigation({ activeId, href }) {
    return groups.map((group) => `        <section class="pv-group" data-pv-group>
          <h2 class="pv-group-title" data-pv-group-title>${esc(group.title)}</h2>
${group.items.map((id) => {
    const section = byId.get(id);
    const current = id === activeId;
    const search = `${section.title} ${id} ${group.title} ${section.description}`.toLowerCase();
    return `          <a class="pv-nav-link${current ? " is-active" : ""}" data-pv-nav-link data-pv-search-text="${esc(search)}" href="${href(id)}"${current ? ' aria-current="page"' : ""}>${esc(section.title)}</a>`;
}).join("\n")}
        </section>`).join("\n");
}

function shell({ title, pageId, activeId, hero, body, lib, assets, href, onPage = "", scripts = "", inline = "", landing = false }) {
    return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="dark light" />
  <title>${esc(title)} — UI Library preview</title>
  <link rel="stylesheet" href="${lib}index.css" />
  <link rel="stylesheet" href="${assets}showcase.css" />
  <link rel="stylesheet" href="${assets}site.css" />
</head>
<body data-pv-page="${esc(pageId)}"${landing ? ' class="pv-landing"' : ""}>
  <a class="pv-skip" href="#pv-main">Skip to content</a>
  <div class="pv-shell">
    <aside class="pv-sidebar" id="pv-sidebar">
      <div class="scroll-area pv-sidebar-scroll" aria-label="Component navigation">
        <a class="pv-brand" href="${landing ? "./index.html" : "../index.html"}">
          <span class="pv-brand-mark">u</span>
          <span class="pv-brand-name">UI Library</span>
        </a>
        <label class="pv-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
          <input data-pv-search type="search" placeholder="Filter components…" aria-label="Filter components" autocomplete="off" />
          <kbd class="kbd">/</kbd>
        </label>
        <nav class="pv-nav" aria-label="Components">
  ${navigation({ activeId, href })}
        </nav>
  ${onPage}
      </div>
    </aside>
    <button class="pv-menu-btn btn btn-secondary btn-icon" data-pv-menu type="button" aria-label="Toggle navigation" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>
    </button>
    <div class="pv-backdrop" data-pv-backdrop></div>
    <div class="pv-main-wrap">
      <header class="pv-header">
        <span class="pv-header-title">${esc(title)}</span>
        <div class="pv-header-actions">
          <button class="btn btn-secondary btn-sm" data-pv-theme type="button">Light theme</button>
        </div>
      </header>
      <main class="pv-main" id="pv-main">
${hero}
${body}
      </main>
    </div>
  </div>
  <script src="${assets}site.js"></script>
${scripts}${inline ? `\n${inline}` : ""}
</body>
</html>
`;
}

/* ---------- landing page ---------- */

function landingPage() {
    const cards = groups.map((group) => {
        const items = group.items.map((id) => {
            const section = byId.get(id);
            const search = `${section.title} ${id} ${group.title} ${section.description}`.toLowerCase();
            return `        <a class="pv-card" data-pv-card data-pv-search-text="${esc(search)}" href="pages/${id}.html">
          <span class="pv-card-title">${esc(section.title)}</span>
          <span class="pv-card-desc">${esc(section.description || "")}</span>
          <span class="pv-card-foot"><code class="badge">${esc(id)}</code></span>
        </a>`;
        }).join("\n");
        return `  <section class="pv-group-block" data-pv-group-block>
    <h2 class="pv-group-title-lg">${esc(group.title)} <span class="pv-count">${group.items.length}</span></h2>
    <div class="pv-card-grid">
${items}
    </div>
  </section>`;
    }).join("\n\n");

    const hero = `        <div class="pv-hero pv-hero-lg">
          <h1>Components</h1>
          <p class="pv-lede">Pick a component in the sidebar. Each page shows its variants, states and the exact markup behind them.</p>
        </div>`;

    return shell({
        title: "Components", pageId: "index", activeId: null,
        hero, body: cards,
        scripts: '    <script src="../components/scroll-area/scroll-area.js"></script>',
        lib: "../", assets: "./assets/", href: (id) => `pages/${id}.html`,
        landing: true,
    });
}

/* ---------- class and attribute hooks, read from the real source ---------- */

function hooksPanel(section) {
    const cssRel = `components/${section.id}/${section.id}.css`;
    if (!fs.existsSync(path.join(ROOT, cssRel))) return "";
    const css = read(cssRel);
    const jsRel = `components/${section.id}/${section.id}.js`;
    const source = css + (fs.existsSync(path.join(ROOT, jsRel)) ? read(jsRel) : "");
    const base = { button: "btn", "button-group": "btn-group" }[section.id] || section.id;

    const classes = [...new Set([...css.matchAll(new RegExp(`\\.${base}[a-z0-9-]*`, "g"))]
        .map((match) => match[0].slice(1)))].sort();
    const attrs = [...new Set([...source.matchAll(/data-[a-z-]+/g)].map((match) => match[0]))].sort();
    if (!classes.length && !attrs.length) return "";

    const chips = (items) => items.map((item) => `<code class="badge">${esc(item)}</code>`).join(" ");
    return `      <section class="pv-hooks" aria-labelledby="pv-hooks-title">
        <h2 class="pv-hooks-title" id="pv-hooks-title">Class &amp; attribute hooks <span class="pv-hooks-note">components/${esc(section.id)}/ · .${esc(base)}</span></h2>
        <div class="pv-hooks-row"><span class="pv-hooks-key">Classes</span><div class="pv-hooks-list">${chips(classes)}</div></div>
${attrs.length ? `        <div class="pv-hooks-row"><span class="pv-hooks-key">Attributes</span><div class="pv-hooks-list">${chips(attrs)}</div></div>\n` : ""}      </section>\n`;
}

/* ---------- component pages ---------- */

function componentPage(section, index) {
    const group = groupOf.get(section.id);
    const previous = sections[index - 1];
    const next = sections[index + 1];
    const pager = `      <nav class="pv-pager" aria-label="Component pagination">
${previous ? `        <a class="pv-pager-link" href="${previous.id}.html"><span>← Previous</span><strong>${esc(previous.title)}</strong></a>` : `        <span></span>`}
${next ? `        <a class="pv-pager-link pv-pager-next" href="${next.id}.html"><span>Next →</span><strong>${esc(next.title)}</strong></a>` : `        <span></span>`}
      </nav>`;

    const onPage = section.labels.length ? `      <section class="pv-onpage" data-pv-onpage>
        <h2 class="pv-group-title">On this page</h2>
${section.labels.map((label, i) => `        <a class="pv-onpage-link" href="#pv-label-${i + 1}">${esc(label || `Specimen ${i + 1}`)}</a>`).join("\n")}
      </section>` : "";

    const hero = `        <div class="pv-hero">
          <p class="pv-eyebrow">${esc(group.title)} · ${esc(section.id)}</p>
          <h1>${esc(section.title)}</h1>
          <p class="pv-lede">${esc(section.description || `${section.title} variants, states and markup.`)}</p>
        </div>`;


    const needsPrism = section.id === "code-block";
    const needsCharts = section.id.startsWith("chart");
    const tags = [
        scriptTags(coreScripts, "../../"),
        needsPrism ? scriptTags(prismScripts, "../../") : "",
        needsCharts ? scriptTags(chartScripts, "../../") : "",
    ].filter(Boolean).join("\n");
    const inline = needsCharts ? inlineTags(inlineScripts) : "";

    return shell({
        title: section.title, pageId: section.id, activeId: section.id,
        hero,
        body: `      ${hooksPanel(section)}      <article class="pv-content">\n${linked(section.content)}\n      </article>\n${pager}`,
        lib: "../../", assets: "../assets/", href: (id) => `${id}.html`,
        onPage, scripts: tags, inline,
    });
}

/* ---------- write everything ---------- */

/* Only regenerate generated artifacts; site.css and site.js are hand-authored. */
fs.rmSync(PAGES, { recursive: true, force: true });
fs.rmSync(path.join(OUT, "index.html"), { force: true });
fs.rmSync(path.join(ASSETS, "showcase.css"), { force: true });
fs.mkdirSync(PAGES, { recursive: true });
fs.mkdirSync(ASSETS, { recursive: true });

for (const file of ["site.css", "site.js"]) {
    const source = path.join(ASSETS, file);
    if (!fs.existsSync(source)) throw new Error(`Missing ${path.relative(ROOT, source)} — build the preview assets first`);
}
fs.writeFileSync(path.join(ASSETS, "showcase.css"), style.trim() + "\n");
fs.writeFileSync(path.join(OUT, "index.html"), landingPage());
sections.forEach((section, index) => {
    fs.writeFileSync(path.join(PAGES, `${section.id}.html`), componentPage(section, index));
});

console.log(`Built preview: ${sections.length} component pages + index in ${path.relative(ROOT, OUT)}/`);
