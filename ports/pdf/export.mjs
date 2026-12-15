#!/usr/bin/env node
// Render the built web port to PDF using the library's own print layer.
// Uses the system Chromium via playwright-core (no browser download).
import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

// Static web mode: the same document rendered with the print layer
// applied on screen (unwrapped @media print), as a folder of local
// assets the browser renders directly — a layout-faithful web copy
// of the PDF instead of a paginated one.
if (args.includes("--html")) {
  const outFlag = flag("--out", "");
  const siteFile = outFlag
    ? outFlag.endsWith(".html")
      ? resolve(ROOT, outFlag)
      : resolve(ROOT, outFlag, "index.html")
    : resolve(ROOT, "ports/pdf/out/site/index.html");
  const siteDir = dirname(siteFile);
  mkdirSync(siteDir, { recursive: true });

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
  writeFileSync(
    resolve(siteDir, "ui-library-pdf-print.css"),
    unwrapPrint(readFileSync(resolve(dist, "ui-library-pdf.css"), "utf8")),
  );
  for (const file of ["ui-library.js", "echarts.js", "prism.js"]) {
    copyFileSync(resolve(dist, file), resolve(siteDir, file));
  }
  cpSync(resolve(dist, "pele-esm"), resolve(siteDir, "pele-esm"), { recursive: true, force: true });
  cpSync(resolve(dist, "fonts"), resolve(siteDir, "fonts"), { recursive: true, force: true });

  const html = readFileSync(input, "utf8")
    .replace(/((?:\.\.\/)*)system\/dist\//g, "./")
    .replace("./ui-library-pdf.css", "./ui-library-pdf-print.css");
  writeFileSync(siteFile, html);
  console.log(`pdf port (html): ${siteFile}`);
  process.exit(0);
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
