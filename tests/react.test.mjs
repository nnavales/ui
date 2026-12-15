import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, loadReactDemo } from "./helpers/react-demo.mjs";

describe("react port: demo app", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(async () => {
    await browser.close();
  });

  it("mirrors the vanilla catalog chrome: sidebar, settings, API panels", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      assert.equal(await page.locator("#nav-groups .sidebar-link[href^='#']").count(), 62);
      assert.equal(await page.locator("#sidebar-actions #theme").count(), 1);
      assert.equal(await page.locator("#sidebar-actions #search-cmd").count(), 1);
      assert.equal(await page.locator("#page-layout.native-select").count(), 1);
      assert.equal(await page.locator("#lang-select.native-select").count(), 1);

      await page.selectOption("#page-layout", "page-sm");
      assert.match(await page.locator("#catalog").getAttribute("class"), /page-sm/);

      await page.fill("#u-input", "6");
      await page.waitForFunction(
        () => document.querySelector("#readout")?.textContent === "u = 6px",
        undefined,
        { timeout: 5000 },
      );
      await page.fill("#u-input", "4");

      const themeBefore = await page.evaluate(() => document.documentElement.dataset.theme);
      await page.click("#theme");
      const themeAfter = await page.evaluate(() => document.documentElement.dataset.theme);
      assert.notEqual(themeAfter, themeBefore);
      await page.click("#theme");

      const toggle = page.locator(".catalog-component#button .story-api-toggle");
      await toggle.scrollIntoViewIfNeeded();
      await toggle.click();
      assert.equal(await toggle.getAttribute("aria-expanded"), "true");
      const panel = page.locator(".catalog-component#button .story-api-panel");
      assert.equal(await panel.getAttribute("hidden"), null);
      assert.match(await panel.textContent(), /btn-ghost/);
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("searches components from the sidebar command dialog", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.click("#search-cmd");
      await page.locator("#component-search-dialog .command-input").fill("select");
      await page.locator('#component-search-dialog .command-item[data-value="select"]').click();
      await page.waitForFunction(() => location.hash === "#select", undefined, { timeout: 5000 });
      await page.waitForFunction(
        () => document.querySelector("#component-search-dialog")?.hidden === true,
        undefined,
        { timeout: 5000 },
      );
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("renders CSS-only components and controlled input state", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      const button = page.getByTestId("react-button");
      assert.equal(await button.textContent(), "Action");
      assert.match(await button.getAttribute("class"), /btn-action/);
      assert.doesNotMatch(await button.getAttribute("class"), /btn-lg/);

      await page.getByTestId("react-input").fill("Ada");
      assert.equal(await page.getByTestId("input-value").textContent(), "Ada");
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("selects an item and reports the value through the callback", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.locator('[data-testid="demo-select"] .select-trigger').click();
      await page.locator('[data-testid="demo-select"] .select-item[data-value="banana"]').click();
      await page.waitForFunction(
        () => document.querySelector('[data-testid="select-value"]')?.textContent === "banana",
        undefined,
        { timeout: 5000 },
      );
      assert.equal(await page.getByTestId("select-value").textContent(), "banana");
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("switches tabs and expands an accordion item", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.locator('.tabs-trigger[data-value="details"]').click();
      const detailsPanel = page.locator('.tabs-content[data-value="details"]');
      assert.equal(await detailsPanel.getAttribute("hidden"), null);
      assert.ok(await detailsPanel.isVisible());

      await page.locator(".accordion-trigger", { hasText: "Section two" }).click();
      assert.equal(
        await page.locator(".accordion-trigger", { hasText: "Section two" }).getAttribute("aria-expanded"),
        "true",
      );
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("opens and closes the modal through the imperative handle", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.getByTestId("open-modal").click();
      const open = await page.evaluate(() => {
        const el = document.querySelector(".modal[data-open]");
        return Boolean(el && !el.hidden);
      });
      assert.ok(open, "modal should be open");
      assert.equal(await page.getByTestId("modal-state").textContent(), "open");

      await page.locator(".modal[data-open] .modal-close").click();
      await page.waitForFunction(
        () => document.querySelector('[data-testid="modal-state"]')?.textContent === "closed",
      );
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("removes overlay and scroll lock when an open dialog unmounts", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.getByTestId("mount-dialog").click();
      await page.waitForSelector(".modal-overlay");
      assert.ok(await page.evaluate(() => document.body.classList.contains("modal-open")));

      await page.getByTestId("unmount-dialog").click();
      await page.waitForFunction(() => document.querySelector(".modal-overlay") === null);
      assert.equal(
        await page.evaluate(() => document.body.classList.contains("modal-open")),
        false,
      );
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("shows a toast through the imperative API", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.getByTestId("toast-show").click();
      const toast = page.locator(".toast", { hasText: "Saved" });
      await toast.waitFor({ state: "visible", timeout: 5000 });
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("renders the calendar grid and reports a picked day", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      const days = page.locator(".calendar-day:not(.calendar-day-outside)");
      assert.ok((await days.count()) > 0, "calendar should render day cells");
      await days.first().click();
      await page.waitForFunction(
        () => /^\d{4}-\d{2}-\d{2}$/.test(document.querySelector('[data-testid="calendar-value"]')?.textContent ?? ""),
        undefined,
        { timeout: 5000 },
      );
      const value = await page.getByTestId("calendar-value").textContent();
      assert.match(value, /^\d{4}-\d{2}-\d{2}$/);
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("renders the slider thumb and the chart svg", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      assert.equal(await page.locator('[data-testid="react-slider"] .slider-thumb').count(), 1);
      const svg = page.locator(".chart-card-canvas svg").first();
      await svg.waitFor({ state: "attached", timeout: 10000 });
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("renders a mermaid diagram", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.locator(".mermaid-render svg").waitFor({ state: "attached", timeout: 10000 });
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("highlights code with Prism", async () => {
    const loaded = await loadReactDemo(browser);
    try {
      const { page } = loaded;
      await page.locator(".code-block .token").first().waitFor({ state: "attached", timeout: 5000 });
      assert.ok((await page.locator(".code-block .token").count()) > 0);
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });
});
