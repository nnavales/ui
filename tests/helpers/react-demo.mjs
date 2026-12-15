import { resolve } from "node:path";
import { ROOT } from "./catalog.mjs";

export { launchBrowser } from "./catalog.mjs";

const DEMO_URL = `file://${resolve(ROOT, "ports/react/demo/dist/index.html")}`;

/**
 * Load the built React demo. Returns the page plus every
 * pageerror/console.error seen since load.
 */
export async function loadReactDemo(browser, { viewport = { width: 1280, height: 800 } } = {}) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  await page.goto(DEMO_URL, { waitUntil: "networkidle" });
  await page.locator("#root [data-react-ready]").waitFor({ state: "attached", timeout: 15000 });
  await page.waitForTimeout(300);
  return {
    page,
    errors,
    async close() {
      await context.close();
    },
  };
}
