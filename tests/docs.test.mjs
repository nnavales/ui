import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { ROOT, launchBrowser, loadDocs } from "./helpers/docs-demo.mjs";

describe("docs: site", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(async () => {
    await browser.close();
  });

  it("docs code passes the dogfooding lint", () => {
    const output = execFileSync("node", [resolve(ROOT, "system/scripts/lint-docs.mjs")], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.match(output, /lint-docs: ok/);
  });

  it("renders the Button reference page with overview, examples and API", async () => {
    const loaded = await loadDocs(browser);
    try {
      const { page } = loaded;
      assert.equal(await page.locator(".page-layout-main h1").textContent(), "Button");
      assert.match(await page.locator(".page-layout-main").textContent(), /CSS-only button|button/);

      const overviewCases = page.locator("#generic-overview [data-matrix-case]");
      const ovCount = await overviewCases.count();
      const ovCaseCount = Number(await page.locator("#generic-overview").getAttribute("data-case-count") || "0");
      assert.ok(ovCount >= 1 || ovCaseCount >= 1);
      assert.equal(await page.locator("#generic-overview").getAttribute("data-fw-mounted"), "vanilla");

      const exampleCases = page.locator("#generic-example-preview [data-matrix-case]");
      assert.equal(await exampleCases.count(), 1);
      assert.equal(await page.locator("#generic-example-preview").getAttribute("data-fw-mounted"), "vanilla");
      assert.ok((await page.locator('select[aria-label="Select example"] option').count()) >= 1);

      const apiText = await page.locator("section:has(#api)").textContent();
      assert.match(apiText, /\.btn-sm/);
      assert.match(apiText, /btn-destructive/);
      assert.match(apiText, /btn-icon|aria-label/);
      assert.doesNotMatch(apiText, /ReactNode/);

      const tocLinks = page.locator(".toc-link");
      assert.equal(await tocLinks.count(), 3);
      assert.equal(await page.locator(".page-nav-link").count(), 2);
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("navigates through search to another component page", async () => {
    const loaded = await loadDocs(browser);
    try {
      const { page } = loaded;
      await page.click("#docs-search");
      await page.locator("#component-search-dialog .command-input").fill("select");
      await page.locator('#component-search-dialog .command-item[data-value="select"]').click();
      await page.waitForFunction(() => location.search.includes("page=select"), undefined, {
        timeout: 5000,
      });
      await page.waitForFunction(
        () => document.querySelector(".page-layout-main h1")?.textContent === "Select",
        undefined,
        { timeout: 5000 },
      );
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("renders every sidebar page without errors", async () => {
    const loaded = await loadDocs(browser);
    try {
      const { page } = loaded;
      const slugs = await page.evaluate(() =>
        [...new Set([...document.querySelectorAll("[data-page]")].map((a) => a.dataset.page))],
      );
      assert.ok(slugs.length >= 70, `expected at least 70 sidebar pages, got ${slugs.length}`);
      const base = `file://${resolve(ROOT, "apps/docs/dist/index.html")}`;
      for (const slug of slugs) {
        await page.goto(`${base}?page=${slug}`, { waitUntil: "networkidle" });
        const h1 = await page.locator(".page-layout-main h1").textContent();
        assert.ok(h1 && h1.trim().length > 0, `page ${slug} has no heading`);
        const text = await page.locator(".page-layout-main").textContent();
        assert.doesNotMatch(text, /ReactNode/, `page ${slug} leaks React API`);
      }
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("has no horizontal overflow at mobile width on representative pages", async () => {
    const loaded = await loadDocs(browser, { viewport: { width: 390, height: 844 } });
    try {
      const { page } = loaded;
      const base = `file://${resolve(ROOT, "apps/docs/dist/index.html")}`;
      for (const slug of ["button", "select", "datatable", "table", "chart", "calendar", "combobox", "sidebar"]) {
        await page.goto(`${base}?page=${slug}`, { waitUntil: "networkidle" });
        await page.locator(".page-layout-main h1").waitFor({ state: "attached", timeout: 15000 });
        await page.waitForTimeout(1200);
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const main = document.querySelector(".page-layout-main");
          return {
            doc: doc.scrollWidth - doc.clientWidth,
            main: main ? main.scrollWidth - main.clientWidth : 0,
          };
        });
        assert.ok(overflow.doc <= 1 && overflow.main <= 1, `${slug} overflows at mobile width: ${JSON.stringify(overflow)}`);
      }
      assert.deepEqual(loaded.errors.filter((e) => !e.includes("favicon")), []);
    } finally {
      await loaded.close();
    }
  });

  it("has no critical or serious axe violations on the Button page", async () => {
    const loaded = await loadDocs(browser);
    try {
      const { page } = loaded;
      await page.addScriptTag({ path: resolve(ROOT, "node_modules/axe-core/axe.min.js") });
      const violations = await page.evaluate(async () => {
        const result = await window.axe.run(".page-layout-main", {
          resultTypes: ["violations"],
        });
        return result.violations
          .filter((v) => v.impact === "critical" || v.impact === "serious")
          .map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`);
      });
      assert.deepEqual(violations, []);
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });
});
