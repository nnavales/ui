import { resolve } from "node:path";
import { ROOT } from "./catalog.mjs";

export { launchBrowser, ROOT } from "./catalog.mjs";

const DOCS_URL = `file://${resolve(ROOT, "ports/docs/dist/index.html")}`;

/**
 * Load the built documentation site. Returns the page plus every
 * pageerror/console.error seen since load.
 */
export async function loadDocs(browser, { viewport = { width: 1440, height: 900 } } = {}) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  await page.goto(DOCS_URL, { waitUntil: "networkidle" });
  await page.locator(".page-layout").waitFor({ state: "attached", timeout: 15000 });
  await page.waitForTimeout(300);
  return {
    page,
    errors,
    async close() {
      await context.close();
    },
  };
}
