import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, loadSvelteDemo } from "./helpers/svelte-demo.mjs";

describe("svelte port: demo app", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(async () => {
    await browser.close();
  });

  it("renders components and reports select state", async () => {
    const loaded = await loadSvelteDemo(browser);
    try {
      const { page } = loaded;
      const button = page.getByTestId("svelte-button");
      assert.equal(await button.textContent(), "Action");
      assert.match(await button.getAttribute("class"), /btn-action/);

      await page.locator('[data-testid="demo-select"] .select-trigger').click();
      await page.locator('[data-testid="demo-select"] .select-item[data-value="banana"]').click();
      await page.waitForFunction(
        () => document.querySelector('[data-testid="select-value"]')?.textContent === "banana",
        undefined,
        { timeout: 5000 },
      );
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("opens the modal through the bound controller", async () => {
    const loaded = await loadSvelteDemo(browser);
    try {
      const { page } = loaded;
      await page.getByTestId("open-modal").click();
      const open = await page.evaluate(() => {
        const el = document.querySelector(".modal[data-open]");
        return Boolean(el && !el.hidden);
      });
      assert.ok(open, "modal should be open");
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("renders the chart svg", async () => {
    const loaded = await loadSvelteDemo(browser);
    try {
      const { page } = loaded;
      const svg = page.locator(".chart-card-canvas svg").first();
      await svg.waitFor({ state: "attached", timeout: 10000 });
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });
});
