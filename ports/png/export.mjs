#!/usr/bin/env node
// Rasterize the built web port at a chosen logical width and density.
// deviceScaleFactor is an export concern; sizes in the page come from --u.
import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const input = resolve(ROOT, flag("--input", "system/dist/web/index.html"));
const output = resolve(ROOT, flag("--out", "system/dist/exports/web.png"));
const width = Number(flag("--width", "1280"));
const scale = Number(flag("--scale", "2"));
const theme = flag("--theme", "dark");
const fullPage = args.includes("--full-page");
mkdirSync(dirname(output), { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({
  viewport: { width, height: 720 },
  deviceScaleFactor: scale,
});
await page.goto(pathToFileURL(input).href, { waitUntil: "networkidle" });
await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
await page.screenshot({ path: output, fullPage });
await browser.close();
console.log(`png port: ${output} (${width}px @ ${scale}x)`);
