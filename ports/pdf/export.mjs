#!/usr/bin/env node
// Render the built web port to PDF using the library's own print layer.
// Uses the system Chromium via playwright-core (no browser download).
import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const input = resolve(ROOT, flag("--input", "ports/web/dist/index.html"));
const output = resolve(ROOT, flag("--out", "ports/pdf/out/web.pdf"));
const theme = flag("--theme", "light");
mkdirSync(dirname(output), { recursive: true });

// Static web mode (--html): also write a single-file web copy next
// to the PDF, serialized from the fully rendered page below (charts,
// code and diagrams already painted, source scripts stripped) with
// the print layer inlined and applied on screen. Only the ambient
// is revived live, from the bundle inlined into the copy.
const htmlMode = args.includes("--html");
const htmlOut = output.replace(/\.pdf$/i, ".html");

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
    await page.waitForSelector(".code-block .token", { timeout: 15000 }).catch(() => {});
  }
  await page.waitForTimeout(300);
};

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  // Mermaid diagrams load the Pele chunk as an ES module; file://
  // pages are otherwise blocked from importing it by CORS.
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-web-security", "--allow-file-access-from-files"],
});
const page = await browser.newPage();
await page.goto(pathToFileURL(input).href, { waitUntil: "networkidle" });
await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
await page.emulateMedia({ media: "print" });
// Match the full A4 sheet width while JS callbacks can still run, so
// charts and tables resize to the same boxes the paginated layout
// will use (sections and cover column are sized in vw units of the
// sheet, so the emulated layout must resolve them at sheet width).
await page.setViewportSize({ width: 794, height: 1123 });
await waitForRenders(page);
await page.pdf({
  path: output,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
});

if (htmlMode) {
  // Reload the source and serialize the rendered DOM: charts, code
  // and diagrams are already painted, so the copy needs no runtime
  // packages at view time. The ambient canvas cannot serialize, so
  // it is replaced by a snapshot image of itself, taken under screen
  // media with reduced motion: the component's own first frame with
  // its mask fade intact, cover content hidden so no text bakes into
  // the image. The print pass below then runs as for the PDF.
  await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });
  await page.goto(pathToFileURL(input).href, { waitUntil: "networkidle" });
  await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
  await page.setViewportSize({ width: 794, height: 1123 });
  await waitForRenders(page);
  const ambientHost = page.locator(".pdf-cover-ambient").first();
  let ambientDataUri = null;
  if (await ambientHost.count()) {
    await page.evaluate(() => {
      document.querySelector(".pdf-cover-content")?.style.setProperty("visibility", "hidden");
    });
    ambientDataUri = `data:image/jpeg;base64,${(await ambientHost.screenshot({ type: "jpeg", quality: 85 })).toString("base64")}`;
    await page.evaluate(() => {
      document.querySelector(".pdf-cover-content")?.style.removeProperty("visibility");
    });
  }
  await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 794, height: 1123 });
  await waitForRenders(page);
  const snapshot = await page.evaluate((dataUri) => {
    const host = document.querySelector(".pdf-cover-ambient");
    if (host && dataUri) {
      host.innerHTML = `<img src="${dataUri}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`;
    }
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
    return "<!doctype html>\n" + document.documentElement.outerHTML;
  }, ambientDataUri);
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
  // added above makes that scaling proportional). The ambient gets
  // its component mask back: the unwrapped print layer removed it so
  // the effect owns the sheet on paper. The web copy also carries a
  // fixed header (brand left, ghost theme toggle right) and a
  // contents bar that appears on scroll and spies the current
  // section; the dark token block is lifted from the full bundle so
  // the toggle wins over the unwrapped print tokens.
  const darkThemeCss = ruleBlock(
    readFileSync(resolve(dist, "ui-library.css"), "utf8"),
    '[data-theme="dark"]',
  );
  const webStyle = `
${darkThemeCss}
main.page { max-inline-size: 1024px; }
.pdf-cover-ambient .layer {
  -webkit-mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
  mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
}
.pdf-cover-content { margin-inline: auto; }
.page > .doc-section,
.page > .doc-header { inline-size: 72%; margin-inline: auto; }
.chart-card-canvas > div { inline-size: 100% !important; block-size: 100% !important; }
[data-theme="dark"] .chart-card-canvas svg { filter: invert(0.92) hue-rotate(180deg); }
.doc-section { scroll-margin-top: 124px; }
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
.doc-web-header {
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  z-index: 60;
  background: var(--bg);
  border-block-end: 1px solid var(--border);
}
.doc-web-header-inner {
  max-inline-size: 1024px;
  margin-inline: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-4);
  padding-inline: var(--spacing-6);
  block-size: 56px;
}
.doc-web-brand {
  display: flex;
  align-items: center;
  min-inline-size: 0;
  overflow: hidden;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.doc-web-brand img { block-size: 24px; inline-size: auto; }
.doc-web-actions { display: flex; align-items: center; gap: var(--spacing-2); }
.doc-web-theme {
  display: grid;
  place-items: center;
  inline-size: 36px;
  block-size: 36px;
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--foreground);
  cursor: pointer;
}
.doc-web-theme:hover { background: var(--surface); }
.doc-web-icon { inline-size: 20px; block-size: 20px; }
.doc-web-icon.icon-sun { display: none; }
[data-theme="dark"] .doc-web-icon.icon-sun { display: block; }
[data-theme="dark"] .doc-web-icon.icon-moon { display: none; }
.doc-web-toc {
  position: fixed;
  inset-block-start: 56px;
  inset-inline: 0;
  z-index: 59;
  visibility: hidden;
  opacity: 0;
  transform: translateY(-6px);
  transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s;
}
.doc-web-toc.is-visible { visibility: visible; opacity: 1; transform: none; }
.doc-web-toc-bar {
  display: block;
  inline-size: 100%;
  padding: 0;
  border: 0;
  border-block-end: 1px solid var(--border);
  background: var(--bg);
  color: var(--foreground);
  font: inherit;
  cursor: pointer;
}
.doc-web-toc-inner {
  max-inline-size: 1024px;
  margin-inline: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-4);
  padding-inline: var(--spacing-6);
  block-size: 52px;
}
.doc-web-toc-current {
  display: flex;
  align-items: baseline;
  gap: var(--spacing-4);
  min-inline-size: 0;
}
.doc-web-toc-num { color: var(--muted-foreground); font-variant-numeric: tabular-nums; }
.doc-web-toc-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.doc-web-chevron { flex: none; inline-size: 18px; block-size: 18px; transition: transform 0.18s ease; }
.doc-web-toc-bar[aria-expanded="true"] .doc-web-chevron { transform: rotate(180deg); }
.doc-web-toc-panel {
  background: var(--bg);
  border-block-end: 1px solid var(--border);
  box-shadow: 0 16px 32px rgb(0 0 0 / 0.08);
  max-block-size: calc(100dvh - 124px);
  overflow: auto;
}
.doc-web-toc-list {
  max-inline-size: 1024px;
  margin: 0 auto;
  padding: 0;
  padding-inline: var(--spacing-6);
  list-style: none;
}
.doc-web-toc-link {
  display: flex;
  align-items: baseline;
  gap: var(--spacing-4);
  padding-block: calc(var(--u) * 3.5);
  color: var(--foreground);
  text-decoration: none;
}
.doc-web-toc-link:hover { background: var(--surface); }
.doc-web-toc-link-title { overflow-wrap: anywhere; }
.doc-web-toc-list li + li .doc-web-toc-link {
  border-block-start: 1px solid color-mix(in srgb, var(--foreground) 14%, transparent);
}
.doc-web-toc-list li[aria-current="true"] .doc-web-toc-link { font-weight: 600; }
.doc-web-toc-list li[aria-current="true"] .doc-web-toc-num { color: var(--accent-blue); font-weight: 600; }
`;
  const finalHtml = snapshot.replace(
    /<link[^>]*href="[^"]*ui-library-pdf\.css"[^>]*>/,
    () =>
      `<style>\n${inlineFonts(unwrapPrint(readFileSync(resolve(dist, "ui-library-pdf.css"), "utf8")))}${webStyle}</style>`,
  );
  // Revive the ambient live: the serialized snapshot image stays as
  // the no-JS fallback, and the inlined bundle (alone, no peers)
  // swaps it for the real animated component on load.
  const inline = (file) =>
    readFileSync(resolve(dist, file), "utf8").replaceAll("</script", "<\\/script");
  const ambientBoot = `<script>\n${inline("ui-library-pdf.js")}\n</script>\n<script>\n(function () {\n  var host = document.querySelector(".pdf-cover-ambient");\n  var UI = window.UI;\n  if (!host || !UI || !UI.AmbientBackground) return;\n  var el = UI.AmbientBackground.create({ accent: host.dataset.accent || undefined, className: "pdf-cover-ambient" });\n  host.replaceWith(el);\n  UI.AmbientBackground.init(document);\n})();\n</script>`;
  const chromeHtml = `
<header class="doc-web-header">
  <div class="doc-web-header-inner">
    <span class="doc-web-brand" data-web-brand></span>
    <span class="doc-web-actions">
      <button type="button" class="doc-web-theme" data-web-theme aria-label="Toggle color theme">
        <svg class="doc-web-icon icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>
        <svg class="doc-web-icon icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
      </button>
    </span>
  </div>
</header>
<nav class="doc-web-toc" data-web-toc aria-label="Contents">
  <button type="button" class="doc-web-toc-bar" data-web-toc-bar aria-expanded="false" aria-controls="doc-web-toc-panel">
    <span class="doc-web-toc-inner">
      <span class="doc-web-toc-current">
        <span class="doc-web-toc-num" data-web-toc-num>01</span>
        <span class="doc-web-toc-title" data-web-toc-title></span>
      </span>
      <svg class="doc-web-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </span>
  </button>
  <div class="doc-web-toc-panel" data-web-toc-panel id="doc-web-toc-panel" hidden>
    <ol class="doc-web-toc-list" data-web-toc-list></ol>
  </div>
</nav>`;
  const webChromeJs = `
(function () {
  var root = document.documentElement;
  // Brand: reuse the cover brand (wordmark or logo), title as fallback.
  var brandSlot = document.querySelector("[data-web-brand]");
  var mark = document.querySelector(".pdf-cover-mark");
  var logo = document.querySelector(".pdf-cover-logo");
  if (brandSlot) {
    if (mark && mark.textContent.trim()) {
      brandSlot.textContent = mark.textContent.trim();
    } else if (logo && logo.getAttribute("src")) {
      var img = document.createElement("img");
      img.src = logo.getAttribute("src");
      img.alt = "";
      brandSlot.appendChild(img);
    } else {
      var title = document.querySelector(".pdf-cover-title");
      if (title) brandSlot.textContent = title.textContent.trim();
    }
  }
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
  // Contents bar: appears after scrolling a bit, spies the current
  // section, and expands to every top-level section.
  var toc = document.querySelector("[data-web-toc]");
  var bar = document.querySelector("[data-web-toc-bar]");
  var panel = document.querySelector("[data-web-toc-panel]");
  var list = document.querySelector("[data-web-toc-list]");
  var numEl = document.querySelector("[data-web-toc-num]");
  var titleEl = document.querySelector("[data-web-toc-title]");
  var sections = Array.prototype.slice.call(document.querySelectorAll("main.page > .doc-section"));
  if (!toc || !bar || !panel || !list || !sections.length) {
    if (toc) toc.remove();
    return;
  }
  var links = sections.map(function (section, i) {
    var heading = section.querySelector(":scope > h2");
    var num = ("0" + (i + 1)).slice(-2);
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
    a.addEventListener("click", function () { closePanel(); });
    return { section: section, li: li, num: num, title: t.textContent };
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
    });
  }
  function closePanel() {
    panel.hidden = true;
    bar.setAttribute("aria-expanded", "false");
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      toc.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.5);
      var idx = 0;
      links.forEach(function (link, i) {
        if (link.section.getBoundingClientRect().top <= window.innerHeight * 0.45) idx = i;
      });
      setCurrent(idx);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  bar.addEventListener("click", function () {
    var open = panel.hidden;
    panel.hidden = !open;
    bar.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanel();
  });
  onScroll();
})();
`;
  const chromeScript = `<script>${webChromeJs}</script>`;
  mkdirSync(dirname(htmlOut), { recursive: true });
  const withChrome = finalHtml
    .replace(/<body[^>]*>/, (m) => m + chromeHtml)
    .replace("</body>", ambientBoot + chromeScript + "</body>");
  writeFileSync(htmlOut, withChrome);
  console.log(`pdf port (html): ${htmlOut}`);
}
await browser.close();
console.log(`pdf port: ${output}`);
