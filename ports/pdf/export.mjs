#!/usr/bin/env node
// Render the built web port to PDF using the library's own print layer.
// Uses the system Chromium via playwright-core (no browser download).
import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, readFileSync } from "node:fs";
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

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.goto(pathToFileURL(input).href, { waitUntil: "networkidle" });
await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
await page.emulateMedia({ media: "print" });
// Match the A4 layout width while JS callbacks can still run, so charts
// and tables resize to the print box before the PDF rasterizes them.
await page.setViewportSize({ width: 794, height: 1123 });
await page.waitForTimeout(600);
// JS-sized artifacts (charts, canvases) take the emulated layout width,
// which is the full sheet; the paginated box is narrower by the
// document's own @page margins. Resize once more to that content width
// so fixed-size boxes do not overflow the printed page.
const marginToPx = (v) => (v.endsWith("%") ? (794 * parseFloat(v)) / 100 : parseFloat(v));
const widthFromMargin = (margin) => {
  const parts = margin.split(/\s+/).filter(Boolean).map(marginToPx);
  if (parts.length === 1) return Math.round(794 - parts[0] * 2);
  if (parts.length === 2 || parts.length === 3) return Math.round(794 - parts[1] * 2);
  if (parts.length === 4) return Math.round(794 - (parts[1] + parts[3]));
  return null;
};
let contentWidth = await page.evaluate(() => {
  for (const sheet of document.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of rules ?? []) {
      if (rule.type === CSSRule.PAGE_RULE && !rule.name && rule.style.margin) return rule.style.margin;
    }
  }
  return null;
}).then((margin) => (margin ? widthFromMargin(margin) : null));
if (!contentWidth) {
  try {
    const css = readFileSync(resolve(ROOT, "system/dist/ui-library-pdf.css"), "utf8");
    const match = css.match(/@page\s*\{[^}]*margin:\s*([^;]+);/);
    if (match) contentWidth = widthFromMargin(match[1].trim());
  } catch {
    contentWidth = null;
  }
}
if (contentWidth && contentWidth < 794) {
  await page.setViewportSize({ width: contentWidth, height: 1123 });
  await page.waitForTimeout(600);
}
await page.pdf({
  path: output,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
});
await browser.close();
console.log(`pdf port: ${output}`);
