#!/usr/bin/env node
// Render a Doc page (HTML input, or a JSON DocDocument) to PDF using
// the library's own print layer, optionally with a standalone web copy.
// Uses the system Chromium via playwright-core (no browser download).
import { chromium } from "playwright-core";
import { basename, delimiter, join, relative, resolve, sep, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const escapeHtml = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const escapeAttr = (s) => escapeHtml(s).replaceAll('"', "&quot;");

const input = resolve(process.cwd(), flag("--input", "ports/web/dist/index.html"));
const output = resolve(process.cwd(), flag("--out", "ports/pdf/out/web.pdf"));
mkdirSync(dirname(output), { recursive: true });

// JSON input: a DocDocument ({ metadata, sections[], lang? }) rendered
// through a temporary page next to the JSON, so relative assets in the
// document resolve from the JSON's own directory.
const isJsonInput = input.toLowerCase().endsWith(".json");
let inputPath = input;
let jsonTempHtml = "";
if (isJsonInput) {
  const parsed = JSON.parse(readFileSync(input, "utf8"));
  if (!parsed || typeof parsed !== "object" || !parsed.metadata || !Array.isArray(parsed.sections)) {
    throw new Error(`JSON input must be a DocDocument { metadata, sections[] }: ${input}`);
  }
  const { lang, ...doc } = parsed;
  const jsonDir = dirname(input);
  jsonTempHtml = resolve(jsonDir, ".doc-export-input.html");
  const distRel = relative(jsonDir, resolve(ROOT, "system/dist")).split(sep).join("/");
  const pageTitle = escapeHtml(typeof doc.metadata.title === "string" ? doc.metadata.title : "");
  const pageLang = typeof lang === "string" && lang ? lang.replaceAll('"', "") : "en";
  writeFileSync(
    jsonTempHtml,
    `<!doctype html>\n<html lang="${pageLang}" data-theme="light">\n<head>\n<meta charset="utf-8">\n<title>${pageTitle}</title>\n<link rel="stylesheet" href="${distRel}/ui-library-pdf.css">\n<script src="${distRel}/ui-library-pdf.js"></script>\n</head>\n<body>\n<main id="doc"></main>\n<script>window.UI.Doc.mount(document.getElementById("doc"), ${JSON.stringify(doc).replaceAll("</script", "<\\/script")});</script>\n</body>\n</html>\n`,
  );
  inputPath = jsonTempHtml;
  process.on("exit", () => rmSync(jsonTempHtml, { force: true }));
}

// Static web mode (--html): also write a single-file web copy next
// to the PDF, serialized from the fully rendered page below (charts,
// code and diagrams already painted, source scripts stripped) with
// the print layer inlined and applied on screen. The hero ambient
// (when the document has no image) is revived live from the bundle
// inlined into the copy.
const htmlMode = args.includes("--html");
const htmlOut = /\.pdf$/i.test(output) ? output.replace(/\.pdf$/i, ".html") : `${output}.html`;

const unwrapPrint = (css) => {
  let out = css;
  for (;;) {
    const at = out.indexOf("@media print");
    if (at < 0) return out;
    const open = out.indexOf("{", at + "@media print".length);
    if (open < 0) return out;
    let depth = 0;
    let close = open;
    for (; close < out.length; close++) {
      if (out[close] === "{") depth++;
      else if (out[close] === "}" && --depth === 0) break;
    }
    out = out.slice(0, at) + out.slice(open + 1, close) + out.slice(close + 1);
  }
};

const ruleBlock = (css, selector) => {
  const at = css.indexOf(selector);
  if (at < 0) return "";
  const open = css.indexOf("{", at + selector.length);
  if (open < 0) return "";
  let depth = 0;
  for (let close = open; close < css.length; close++) {
    if (css[close] === "{") depth++;
    else if (css[close] === "}" && --depth === 0) return css.slice(at, close + 1);
  }
  return "";
};

const waitForRenders = async (page) => {
  // Charts, code and diagrams paint async (peer autoload, lazy Pele,
  // ResizeObserver after the sheet resize): wait for real output.
  if (await page.locator(".chart-canvas svg, .chart-card-canvas svg").count()) {
    await page.waitForSelector(".chart-canvas svg, .chart-card-canvas svg", { timeout: 15000 }).catch(() => {});
  }
  if (await page.locator(".mermaid").count()) {
    await page.waitForSelector('.mermaid[data-rendered="true"] svg', { timeout: 15000 }).catch(() => {});
  }
  if (await page.locator(".code-block code").count()) {
    await page.waitForSelector(".code-block .token", { timeout: 4000 }).catch(() => {});
  }
  await page.waitForTimeout(300);
};

const findChromium = () => {
  const candidates = [
    process.env.CHROMIUM_PATH,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/microsoft-edge",
    "/snap/bin/chromium",
    "/opt/homebrew/bin/chromium",
    "/opt/homebrew/bin/google-chrome",
    "/usr/local/bin/chromium",
    "/usr/local/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    candidates.push(join(dir, "chromium"), join(dir, "google-chrome"));
  }
  return candidates.find((p) => p && existsSync(p));
};
const browser = await chromium.launch({
  executablePath: findChromium() || "/usr/bin/chromium",
  // Mermaid diagrams load the Pele chunk as an ES module; file://
  // pages are otherwise blocked from importing it by CORS.
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-web-security", "--allow-file-access-from-files"],
});
const page = await browser.newPage();
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error));
const assertNoPageErrors = () => {
  if (pageErrors.length) {
    throw new Error(`Page failed to render: ${String(pageErrors[0]?.message ?? pageErrors[0])}`);
  }
};
const loadRendered = async () => {
  await page.goto(pathToFileURL(inputPath).href, { waitUntil: "networkidle" });
  // Capture always renders light: the PDF is light by design, and the
  // web copy starts light (its own toggle switches themes on screen).
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  await page.emulateMedia({ media: "print" });
  // Match the full A4 sheet width while JS callbacks can still run, so
  // charts and tables resize to the same boxes the paginated layout
  // will use (sections and cover column are sized in vw units of the
  // sheet, so the emulated layout must resolve them at sheet width).
  await page.setViewportSize({ width: 794, height: 1123 });
  await waitForRenders(page);
  assertNoPageErrors();
};
await loadRendered();
await page.pdf({
  path: output,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
});

if (htmlMode) {
  // Reload the source and serialize the rendered DOM with the cover
  // omitted: charts, code and diagrams are already painted, so the
  // copy needs no runtime packages at view time. The cover brand is
  // kept for the web header. The print pass runs as for the PDF.
  await loadRendered();
  const snapshotData = await page.evaluate(async () => {
    // Embed document images: the web copy must stand alone, so
    // relative sources become data URIs. Failures keep the original.
    const imgs = Array.from(document.querySelectorAll("main.page img")).filter(
      (img) => !img.closest(".pdf-cover"),
    );
    await Promise.all(imgs.map(async (img) => {
      const src = img.getAttribute("src") ?? "";
      if (!src || src.startsWith("data:")) return;
      try {
        const res = await fetch(new URL(src, document.baseURI).href);
        if (!res.ok) return;
        const bytes = new Uint8Array(await res.arrayBuffer());
        let binary = "";
        bytes.forEach((b) => { binary += String.fromCharCode(b); });
        img.setAttribute("src", `data:${res.headers.get("content-type") || "application/octet-stream"};base64,${btoa(binary)}`);
      } catch { /* keep the original src */ }
    }));
    const logoSrc = document.querySelector(".pdf-cover-logo")?.getAttribute("src") ?? "";
    const brand = {
      text: document.querySelector(".pdf-cover-mark")?.textContent.trim() ?? "",
      logo: logoSrc.startsWith("data:") ? logoSrc : "",
      title: document.querySelector(".pdf-cover-title")?.textContent.trim() ?? "",
    };
    let extra = {};
    try {
      extra = JSON.parse(document.querySelector(".pdf-cover")?.dataset.metadataExtra ?? "{}");
    } catch {
      extra = {};
    }
    const meta = {
      lang: document.documentElement.lang || "en",
      published: document.querySelector(".pdf-cover-date")?.textContent.trim() ?? "",
      authors: Array.from(document.querySelectorAll(".pdf-cover-meta-authors .pdf-cover-authors"))
        .map((el) => el.textContent.trim())
        .filter(Boolean),
      extra,
    };
    const heroImg = Array.from(document.querySelectorAll("main.page img")).find(
      (img) => !img.closest(".pdf-cover"),
    );
    const hero = {
      src: heroImg?.getAttribute("src") ?? "",
      alt: heroImg?.getAttribute("alt") ?? "",
    };
    document.querySelector(".pdf-cover")?.remove();
    // ECharts SVG has no viewBox: without one, its captured pixel
    // coordinates stay glued to the top-left when CSS stretches the
    // element on screen. Give it the captured box as its viewBox so
    // the drawing scales and centers (default meet) at any width.
    document.querySelectorAll(".chart-card-canvas svg, .chart-canvas svg").forEach((svg) => {
      const w = svg.getAttribute("width");
      const h = svg.getAttribute("height");
      if (w && h && !svg.hasAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    });
    document.querySelectorAll("script").forEach((script) => script.remove());
    return { html: "<!doctype html>\n" + document.documentElement.outerHTML, brand, meta, hero };
  });
  const snapshot = snapshotData.html;
  const dist = resolve(ROOT, "system/dist");
  const mimeOf = (file) =>
    file.endsWith(".woff2") ? "font/woff2" : file.endsWith(".woff") ? "font/woff" : "font/ttf";
  const inlineFonts = (css) =>
    css.replace(/url\(["']?\.\/fonts\/([^"')]+)["']?\)/g, (_url, file) =>
      `url("data:${mimeOf(file)};base64,${readFileSync(resolve(dist, "fonts", file)).toString("base64")}")`,
    );
  // The chart renderer sized its box to the sheet-width column; on
  // screen the card is wider, so let the serialized SVG scale to the
  // card instead of sitting at its captured pixel size (the viewBox
  // added above makes that scaling proportional). The web copy also
  // carries a fixed header (brand left, ghost buttons right) whose
  // contents button reveals the current-section bar, expandable to
  // the full list. Theme colors and the --u scale are the design
  // system's own in both modes (blocks lifted from the full bundle,
  // after the unwrapped print layer); print type sizes and spacing
  // rhythm stay, since the copy replicates the paper layout.
  const fullCss = readFileSync(resolve(dist, "ui-library.css"), "utf8");
  const darkThemeCss = ruleBlock(fullCss, '[data-theme="dark"]');
  const lightThemeCss = ruleBlock(fullCss, '[data-theme="light"]');
  const uMatch = fullCss.match(/--u:\s*([^;]+);/);
  const uCss = uMatch ? `:root { --u: ${uMatch[1].trim()}; }` : "";
  const webStyle = `
${lightThemeCss}
${darkThemeCss}
${uCss}
main.page {
  max-inline-size: 1024px;
  padding-block-start: calc(var(--u) * 32);
  padding-block-end: calc(var(--u) * 24);
  --text-sm: calc(var(--u) * 4);
  --text-xs: calc(var(--u) * 3);
}
.doc-header-title { font-size: calc(var(--text-md) * 2); }
.doc-web-hero {
  inline-size: 72%;
  max-inline-size: calc(var(--u) * 180);
  aspect-ratio: 16 / 9;
  margin: 0 auto calc(var(--u) * 12);
  overflow: hidden;
  border-radius: var(--radius);
}
.doc-web-hero img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}
.doc-web-hero-ambient { position: relative; }
.doc-web-hero-ambient-bg {
  position: absolute;
  inset: 0;
  min-height: 0;
}
.doc-web-hero-ambient-bg .layer {
  -webkit-mask: none;
  mask: none;
}
.page > .doc-section,
.page > .doc-header { inline-size: 72%; margin-inline: auto; }
.chart-card-canvas > div { inline-size: 100% !important; block-size: 100% !important; }
[data-theme="dark"] .chart-card-canvas svg { filter: invert(0.92) hue-rotate(180deg); }
.doc-section { scroll-margin-top: calc(var(--u) * 29); }
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
.doc-web-header {
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  z-index: 60;
  background: var(--bg);
}
.doc-web-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-4);
  padding-inline: calc(var(--u) * 18);
  block-size: calc(var(--u) * 14);
}
.doc-web-brand {
  display: flex;
  align-items: center;
  min-inline-size: 0;
  overflow: hidden;
  font-size: calc(var(--u) * 4.5);
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.doc-web-brand img { block-size: calc(var(--u) * 7); inline-size: auto; }
.doc-web-actions { display: flex; align-items: center; gap: var(--spacing-2); }
.doc-web-icon-button {
  display: grid;
  place-items: center;
  inline-size: calc(var(--u) * 9);
  block-size: calc(var(--u) * 9);
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--foreground);
  cursor: pointer;
}
.doc-web-icon-button:hover { background: var(--hover); }
.doc-web-icon-button:focus-visible,
.doc-web-toc-bar:focus-visible,
.doc-web-side-link:focus-visible {
  outline: calc(var(--u) * 0.5) solid var(--accent-blue);
  outline-offset: calc(var(--u) * 0.5);
}
.doc-web-icon { inline-size: calc(var(--u) * 5); block-size: calc(var(--u) * 5); }
.doc-web-toc-icon .chev,
.doc-web-toc-icon .l1,
.doc-web-toc-icon .l3 { transform-box: fill-box; transform-origin: center; }
[data-web-toc-button][aria-expanded="true"] .doc-web-toc-icon .chev { transform: rotate(180deg); }
[data-web-toc-button][aria-expanded="true"] .doc-web-toc-icon .l1 { transform: translateY(calc(var(--u) * -0.3)); }
[data-web-toc-button][aria-expanded="true"] .doc-web-toc-icon .l3 { transform: translateY(calc(var(--u) * 0.3)); }
@media (prefers-reduced-motion: no-preference) {
  .doc-web-icon-button { transition: transform 0.15s ease, background 0.15s ease; }
  .doc-web-toc-icon .chev,
  .doc-web-toc-icon .l1,
  .doc-web-toc-icon .l3 { transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1); }
  .doc-web-toc,
  .doc-web-toc-panel { transition: opacity 0.18s ease, transform 0.18s ease; }
  .doc-web-toc-bar .doc-web-chevron { transition: transform 0.18s ease; }
  .doc-web-top-button { transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s; }
}
.doc-web-icon.icon-sun { display: none; }
[data-theme="dark"] .doc-web-icon.icon-sun { display: block; }
[data-theme="dark"] .doc-web-icon.icon-moon { display: none; }
.doc-web-toc {
  position: fixed;
  inset-block-start: calc(var(--u) * 14);
  inset-inline: 0;
  z-index: 59;
  opacity: 0;
  transform: translateY(calc(var(--u) * -1.5));
}
.doc-web-toc.is-open { opacity: 1; transform: none; }
.doc-web-toc-bar {
  display: block;
  inline-size: 100%;
  padding: 0;
  border: 0;
  box-shadow: var(--edge);
  background: var(--bg);
  color: var(--foreground);
  font: inherit;
  font-size: calc(var(--text-sm) * 0.85);
  cursor: pointer;
}
.doc-web-toc-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-3);
  padding-inline: calc(var(--u) * 18);
  block-size: calc(var(--u) * 11);
}
.doc-web-toc-current {
  display: flex;
  align-items: baseline;
  gap: var(--spacing-3);
  min-inline-size: 0;
}
.doc-web-toc-num { color: var(--muted-foreground); font-variant-numeric: tabular-nums; }
.doc-web-toc-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.doc-web-chevron {
  display: grid;
  place-items: center;
  flex: none;
  inline-size: calc(var(--u) * 9);
  block-size: calc(var(--u) * 9);
}
.doc-web-chevron svg { inline-size: calc(var(--u) * 5); block-size: calc(var(--u) * 5); }
.doc-web-toc-bar[aria-expanded="true"] .doc-web-chevron { transform: rotate(180deg); }
.doc-web-toc-panel {
  background: var(--bg);
  opacity: 0;
  transform: translateY(calc(var(--u) * -1.5));
  max-block-size: calc(100dvh - var(--u) * 29);
  overflow: auto;
}
.doc-web-toc-panel.is-open { opacity: 1; transform: none; }
.doc-web-toc-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.doc-web-toc-link {
  display: flex;
  align-items: baseline;
  gap: var(--spacing-3);
  padding-block: calc(var(--u) * 2);
  padding-inline: calc(var(--u) * 18);
  font-size: calc(var(--text-sm) * 0.85);
  color: var(--foreground);
  text-decoration: none;
}
.doc-web-toc-link-title { overflow-wrap: anywhere; }
.doc-web-toc-list li + li .doc-web-toc-link {
  box-shadow: inset 0 1px 0 var(--border);
}
.doc-web-toc-list li:last-child .doc-web-toc-link {
  box-shadow: inset 0 1px 0 var(--border), inset 0 -1px 0 var(--border);
}
.doc-web-toc-list li[aria-current="true"] .doc-web-toc-link { font-weight: 600; }
.doc-web-toc-list li[aria-current="true"] .doc-web-toc-num { color: var(--accent-blue); font-weight: 600; }
.doc-web-side-toc,
.doc-web-meta {
  display: none;
  position: absolute;
  inset-block-start: calc(var(--u) * 20);
  z-index: 58;
}
.doc-web-side-toc {
  inset-inline-start: calc(var(--u) * 18);
  inline-size: calc(var(--u) * 60);
}
.doc-web-meta {
  inset-inline-end: calc(var(--u) * 18);
  inline-size: calc(var(--u) * 70);
}
@media (min-width: 90em) {
  .doc-web-side-toc { display: block; }
  .doc-web-meta {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
}
.doc-web-side-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  block-size: 100%;
}
.doc-web-side-link {
  display: flex;
  align-items: baseline;
  gap: calc(var(--u) * 2);
  padding-block: calc(var(--u) * 1.5);
  line-height: var(--leading-tight);
  color: var(--muted-foreground);
  font-size: calc(var(--text-sm) * 0.85);
  text-decoration: none;
  box-shadow: inset 0 1px 0 var(--border);
}
.doc-web-side-link:hover { color: var(--foreground); }
.doc-web-side-num {
  flex: none;
  color: var(--muted-foreground);
  font-variant-numeric: tabular-nums;
}
.doc-web-side-link-title { overflow-wrap: anywhere; }
.doc-web-side-list li[aria-current="true"] .doc-web-side-link {
  color: var(--foreground);
  font-weight: 600;
}
.doc-web-meta-row {
  display: grid;
  grid-template-columns: calc(var(--u) * 22) minmax(0, 1fr);
  gap: calc(var(--u) * 4);
  padding-block: calc(var(--u) * 3);
  font-size: calc(var(--text-sm) * 0.85);
  line-height: var(--leading-tight);
  box-shadow: inset 0 1px 0 var(--border);
}
.doc-web-meta-label { font-weight: 600; color: var(--foreground); }
.doc-web-meta-value { color: var(--muted-foreground); }
.doc-web-meta-value > span { display: block; }
.doc-web-meta-download { color: var(--foreground); }
.doc-web-top-button {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 2);
  inline-size: auto;
  padding-inline: calc(var(--u) * 4);
  border-radius: var(--radius-full);
  font-size: calc(var(--text-sm) * 0.85);
  font-weight: 600;
  position: fixed;
  inset-inline-end: calc(var(--u) * 18);
  inset-block-end: calc(var(--u) * 8);
  z-index: 60;
  box-shadow: var(--edge);
  opacity: 0;
  visibility: hidden;
  transform: translateY(calc(var(--u) * 1.5));
  pointer-events: none;
}
.doc-web-top-button.is-visible {
  opacity: 1;
  visibility: visible;
  transform: none;
  pointer-events: auto;
}
`;
  const finalHtml = snapshot.replace(
    /<link[^>]*href="[^"]*ui-library-pdf\.css"[^>]*>/,
    () =>
      `<style>\n${inlineFonts(unwrapPrint(readFileSync(resolve(dist, "ui-library-pdf.css"), "utf8")))}${webStyle}</style>`,
  );
  if (finalHtml === snapshot) {
    throw new Error("Input page must link ui-library-pdf.css for the web copy");
  }
  const brandHtml = snapshotData.brand.logo
    ? `<img src="${snapshotData.brand.logo}" alt="">`
    : escapeHtml(snapshotData.brand.text || snapshotData.brand.title);
  const metaText = snapshotData.meta.lang.toLowerCase().startsWith("es")
    ? { published: "Publicado", authors: "Autores", download: "Descargar PDF", onThisPage: "En esta página", metadata: "Metadatos del documento", backTop: "Volver arriba", contents: "Contenido", theme: "Cambiar tema" }
    : { published: "Published", authors: "Authors", download: "Download PDF", onThisPage: "On this page", metadata: "Document metadata", backTop: "Back to top", contents: "Contents", theme: "Toggle color theme" };
  const metaGroup = (label, values) =>
    `<div class="doc-web-meta-row"><span class="doc-web-meta-label">${label}</span><span class="doc-web-meta-value">${values}</span></div>`;
  const metaRows = [];
  if (snapshotData.meta.published) {
    metaRows.push(metaGroup(metaText.published, `<span>${escapeHtml(snapshotData.meta.published)}</span>`));
  }
  if (snapshotData.meta.authors.length) {
    metaRows.push(metaGroup(metaText.authors, snapshotData.meta.authors.map((a) => `<span>${escapeHtml(a)}</span>`).join("")));
  }
  for (const [key, value] of Object.entries(snapshotData.meta.extra ?? {})) {
    if (typeof value !== "string" || !value) continue;
    metaRows.push(metaGroup(escapeHtml(key), `<span>${escapeHtml(value)}</span>`));
  }
  metaRows.push(
    `<div class="doc-web-meta-row"><span></span><a class="doc-web-meta-download" href="data:application/pdf;base64,${readFileSync(output).toString("base64")}" download="${basename(output).replaceAll('"', "_")}">${metaText.download}</a></div>`,
  );
  const heroHtml = snapshotData.hero.src
    ? `<figure class="doc-web-hero"><img src="${escapeAttr(snapshotData.hero.src)}" alt="${escapeAttr(snapshotData.hero.alt)}"></figure>`
    : `<div class="doc-web-hero doc-web-hero-ambient" data-web-hero-ambient></div>`;
  const inline = (file) =>
    readFileSync(resolve(dist, file), "utf8").replaceAll("</script", "<\\/script");
  const ambientBoot = snapshotData.hero.src
    ? ""
    : `<script>\n${inline("ui-library-pdf.js")}\n</script>\n<script>\n(function () {\n  var host = document.querySelector("[data-web-hero-ambient]");\n  var UI = window.UI;\n  if (!host || !UI || !UI.AmbientBackground) return;\n  var el = UI.AmbientBackground.create({ className: "doc-web-hero-ambient-bg" });\n  host.replaceChildren(el);\n  UI.AmbientBackground.init(el);\n})();\n</script>`;
  const chromeHtml = `
<header class="doc-web-header">
  <div class="doc-web-header-inner">
    <span class="doc-web-brand">${brandHtml}</span>
    <span class="doc-web-actions">
      <button type="button" class="doc-web-icon-button" data-web-toc-button aria-expanded="false" aria-controls="doc-web-toc-panel" aria-label="${metaText.contents}">
        <svg class="doc-web-icon doc-web-toc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="l1" d="M3 6h10"/><path class="l2" d="M3 12h10"/><path class="l3" d="M3 18h10"/><path class="chev" d="m16.5 9.5 2.5 2.5 2.5-2.5"/></svg>
      </button>
      <button type="button" class="doc-web-icon-button" data-web-theme aria-label="${metaText.theme}">
        <svg class="doc-web-icon icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>
        <svg class="doc-web-icon icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
      </button>
    </span>
  </div>
</header>
<nav class="doc-web-toc" data-web-toc hidden>
  <button type="button" class="doc-web-toc-bar" data-web-toc-bar aria-expanded="false" aria-controls="doc-web-toc-panel">
    <span class="doc-web-toc-inner">
      <span class="doc-web-toc-current">
        <span class="doc-web-toc-num" data-web-toc-num>01</span>
        <span class="doc-web-toc-title" data-web-toc-title></span>
      </span>
      <span class="doc-web-chevron"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span>
    </span>
  </button>
  <div class="doc-web-toc-panel" data-web-toc-panel id="doc-web-toc-panel" hidden>
    <ol class="doc-web-toc-list" data-web-toc-list></ol>
  </div>
</nav>
<nav class="doc-web-side-toc" data-web-side-toc aria-label="${metaText.onThisPage}">
  <ol class="doc-web-side-list" data-web-side-list></ol>
</nav>
<aside class="doc-web-meta" aria-label="${metaText.metadata}">
  ${metaRows.join("")}
</aside>
<button type="button" class="doc-web-icon-button doc-web-top-button" data-web-top-button aria-label="${metaText.backTop}">
  <svg class="doc-web-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
  <span>${metaText.backTop}</span>
</button>`;
  const webChromeJs = `
(function () {
  var root = document.documentElement;
  // Theme toggle, persisted when storage is available.
  try {
    var saved = localStorage.getItem("doc-web-theme");
    if (saved === "dark" || saved === "light") root.dataset.theme = saved;
  } catch (e) {}
  var themeBtn = document.querySelector("[data-web-theme]");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("doc-web-theme", next); } catch (e) {}
    });
  }
  var topBtn = document.querySelector("[data-web-top-button]");
  if (topBtn) {
    topBtn.addEventListener("click", function () {
      var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }
  // Contents: the header button reveals the current-section bar;
  // the bar expands to the full list. Scroll-spy keeps both in sync.
  var toc = document.querySelector("[data-web-toc]");
  var tocBtn = document.querySelector("[data-web-toc-button]");
  var bar = document.querySelector("[data-web-toc-bar]");
  var panel = document.querySelector("[data-web-toc-panel]");
  var list = document.querySelector("[data-web-toc-list]");
  var sideList = document.querySelector("[data-web-side-list]");
  var sideToc = document.querySelector("[data-web-side-toc]");
  var metaPanel = document.querySelector(".doc-web-meta");
  var numEl = document.querySelector("[data-web-toc-num]");
  var titleEl = document.querySelector("[data-web-toc-title]");
  var sections = Array.prototype.slice.call(document.querySelectorAll("main.page > .doc-section"));
  if (!toc || !tocBtn || !bar || !panel || !list || !sections.length) {
    if (toc) toc.remove();
    return;
  }
  var links = sections.map(function (section, i) {
    var heading = section.querySelector(":scope > h2");
    var num = String(i + 1).padStart(2, "0");
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.className = "doc-web-toc-link";
    if (section.id) a.href = "#" + section.id;
    var n = document.createElement("span");
    n.className = "doc-web-toc-num";
    n.textContent = num;
    var t = document.createElement("span");
    t.className = "doc-web-toc-link-title";
    t.textContent = heading ? heading.textContent.trim() : "";
    a.appendChild(n);
    a.appendChild(t);
    li.appendChild(a);
    list.appendChild(li);
    a.addEventListener("click", function () { closeList(); });
    var miniLi = null;
    if (sideList) {
      miniLi = document.createElement("li");
      var miniA = document.createElement("a");
      miniA.className = "doc-web-side-link";
      if (section.id) miniA.href = "#" + section.id;
      var miniNum = document.createElement("span");
      miniNum.className = "doc-web-side-num";
      miniNum.textContent = num;
      var miniTitle = document.createElement("span");
      miniTitle.className = "doc-web-side-link-title";
      miniTitle.textContent = heading ? heading.textContent.trim() : "";
      miniA.appendChild(miniNum);
      miniA.appendChild(miniTitle);
      miniLi.appendChild(miniA);
      sideList.appendChild(miniLi);
    }
    return { section: section, li: li, miniLi: miniLi, num: num, title: t.textContent };
  });
  var current = -1;
  function setCurrent(i) {
    if (i === current || !links[i]) return;
    current = i;
    numEl.textContent = links[i].num;
    titleEl.textContent = links[i].title;
    links.forEach(function (link, j) {
      if (j === i) link.li.setAttribute("aria-current", "true");
      else link.li.removeAttribute("aria-current");
      if (link.miniLi) {
        if (j === i) link.miniLi.setAttribute("aria-current", "true");
        else link.miniLi.removeAttribute("aria-current");
      }
    });
  }
  var FADE_MS = 190;
  var tocTimer = null;
  var listTimer = null;
  function openList() {
    clearTimeout(listTimer);
    panel.hidden = false;
    bar.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { panel.classList.add("is-open"); });
    });
  }
  function closeList() {
    panel.classList.remove("is-open");
    bar.setAttribute("aria-expanded", "false");
    clearTimeout(listTimer);
    listTimer = setTimeout(function () { panel.hidden = true; }, FADE_MS);
  }
  function showToc() {
    clearTimeout(tocTimer);
    toc.hidden = false;
    tocBtn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { toc.classList.add("is-open"); });
    });
  }
  function hideToc() {
    toc.classList.remove("is-open");
    tocBtn.setAttribute("aria-expanded", "false");
    closeList();
    clearTimeout(tocTimer);
    tocTimer = setTimeout(function () { toc.hidden = true; }, FADE_MS);
  }
  // Align both side panels with the hero visual top; heights stay natural.
  function syncSidePanels() {
    if (!sideToc || !metaPanel) return;
    var hero = document.querySelector(".doc-web-hero");
    if (!hero) return;
    var heroTop = hero.getBoundingClientRect().top + window.scrollY;
    [sideToc, metaPanel].forEach(function (panel) {
      panel.style.height = "";
      panel.style.top = "";
      if (getComputedStyle(panel).display === "none") return;
      panel.style.top = heroTop + "px";
      panel.style.height = panel.scrollHeight + "px";
    });
  }
  window.addEventListener("resize", syncSidePanels);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncSidePanels);
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (topBtn) topBtn.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.75);
      var idx = 0;
      links.forEach(function (link, i) {
        if (link.section.getBoundingClientRect().top <= window.innerHeight * 0.45) idx = i;
      });
      setCurrent(idx);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  tocBtn.addEventListener("click", function () {
    if (toc.hidden) showToc(); else hideToc();
  });
  bar.addEventListener("click", function () {
    if (panel.hidden) openList(); else closeList();
  });
  document.addEventListener("click", function (e) {
    if (!toc.hidden && !toc.contains(e.target) && !e.target.closest(".doc-web-header")) hideToc();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!panel.hidden) closeList(); else hideToc();
  });
  syncSidePanels();
  onScroll();
})();
`;
  const chromeScript = `<script>${webChromeJs}</script>`;
  mkdirSync(dirname(htmlOut), { recursive: true });
  const withHero = /<header class="doc-header">/.test(finalHtml)
    ? finalHtml.replace(/(<header class="doc-header">[\s\S]*?<\/header>)/, `$1${heroHtml}`)
    : finalHtml.replace(/(<main[^>]*>)/, `$1${heroHtml}`);
  const withChrome = withHero
    .replace(/<body[^>]*>/, (m) => m + chromeHtml)
    .replace("</body>", ambientBoot + chromeScript + "</body>");
  writeFileSync(htmlOut, withChrome);
  console.log(`pdf port (html): ${htmlOut}`);
}
await browser.close();
if (jsonTempHtml) rmSync(jsonTempHtml, { force: true });
console.log(`pdf port: ${output}`);
