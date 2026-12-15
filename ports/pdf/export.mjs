#!/usr/bin/env node
// Render the built web port to PDF using the library's own print layer.
// Uses the system Chromium via playwright-core (no browser download).
import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

// Static web mode (--html): also write a single-file web copy of the
// same source next to the PDF — print layer applied on screen with
// the bundle and peers inlined, Pele chunk and fonts copied alongside
// so diagrams and type still resolve. One run, both outputs.
if (args.includes("--html")) {
  const htmlOut = output.replace(/\.pdf$/i, ".html");
  const outDir = dirname(htmlOut);
  mkdirSync(outDir, { recursive: true });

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

  const dist = resolve(ROOT, "system/dist");
  const inline = (file) =>
    readFileSync(resolve(dist, file), "utf8").replaceAll("</script", "<\\/script");
  let html = readFileSync(input, "utf8").replace(
    /<link[^>]*href="[^"]*ui-library-pdf\.css"[^>]*>/,
    () => `<style>\n${unwrapPrint(readFileSync(resolve(dist, "ui-library-pdf.css"), "utf8"))}\n</style>`,
  );
  html = html.replace(
    /<script src="[^"]*ui-library\.js"><\/script>/,
    () =>
      `<script>\n${inline("echarts.js")}\n</script>\n<script>\n${inline("prism.js")}\n</script>\n<script>\n${inline("ui-library.js")}\n</script>`,
  );
  // Web presentation diverges from paper in exactly two ways: the
  // content column centers as a block (instead of sitting at the
  // print start inset), and the ambient keeps the component's own
  // mask fade (the print layer removes it so the effect owns the
  // whole sheet; on screen the fade is the component's look).
  // Heights stay exactly as on paper.
  const webStyle = `<style>
main.page { max-inline-size: 1024px; }
.pdf-cover-ambient .layer {
  -webkit-mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
  mask: linear-gradient(#000000fc 0%, #000000e8 8.98%, transparent 100%);
}
.pdf-cover-content { margin-inline: auto; }
.page > .doc-section,
.page > .doc-header { inline-size: 72%; margin-inline: auto; }
</style>`;
  html = html.replace("</head>", webStyle + "</head>");
  // Freeze ambient motion at its initial frame, the same look the
  // PDF capture lands on: the static copy should not animate into
  // darker phases the printed page never shows.
  const freezeMotion = `<script>
window.matchMedia = ((native) => (query) =>
  query.includes("prefers-reduced-motion")
    ? { matches: true, media: query, addEventListener() {}, removeEventListener() {} }
    : native(query))(window.matchMedia.bind(window));
</script>`;
  html = html.replace("<script>", freezeMotion + "<script>");
  writeFileSync(htmlOut, html);
  cpSync(resolve(dist, "pele-esm"), resolve(outDir, "pele-esm"), { recursive: true, force: true });
  cpSync(resolve(dist, "fonts"), resolve(outDir, "fonts"), { recursive: true, force: true });
  console.log(`pdf port (html): ${htmlOut}`);
}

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
await page.pdf({
  path: output,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
});
await browser.close();
console.log(`pdf port: ${output}`);
