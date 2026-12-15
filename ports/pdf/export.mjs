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
  // the effect owns the sheet on paper.
  const webStyle = `
main.page { max-inline-size: 1024px; }
.pdf-cover-ambient .layer {
  -webkit-mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
  mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
}
.pdf-cover-content { margin-inline: auto; }
.page > .doc-section,
.page > .doc-header { inline-size: 72%; margin-inline: auto; }
.chart-card-canvas > div { inline-size: 100% !important; block-size: 100% !important; }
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
  mkdirSync(dirname(htmlOut), { recursive: true });
  writeFileSync(htmlOut, finalHtml.replace("</body>", ambientBoot + "</body>"));
  console.log(`pdf port (html): ${htmlOut}`);
}
await browser.close();
console.log(`pdf port: ${output}`);
