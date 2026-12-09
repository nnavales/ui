import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, "../..");
export const CATALOG_URL = `file://${resolve(ROOT, "ports/web/dist/index.html")}`;

export async function launchBrowser() {
  return chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
}

/**
 * Load the built catalog, optionally filtered with ?only=<slug|group>.
 * Returns the page plus every pageerror/console.error seen since load.
 */
export async function loadCatalog(browser, { only = "", viewport = { width: 1280, height: 800 } } = {}) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  const url = only ? `${CATALOG_URL}?only=${encodeURIComponent(only)}` : CATALOG_URL;
  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator(".story").first().waitFor({ state: "attached", timeout: 15000 });
  await page.waitForTimeout(150);
  return {
    context,
    page,
    errors,
    async close() {
      await context.close();
    },
  };
}

export const storyBodies = (page) => page.locator(".story-body");

export async function storyBodyOverflow(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".story-body")].map((body) => body.scrollWidth - body.clientWidth),
  );
}

export async function pageHorizontalOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

export function componentBox(page, name) {
  // Catalog boxes carry the component name in their heading.
  return page.locator(".catalog-component", {
    has: page.locator(`:scope > h2:text-is("${name}")`),
  });
}
