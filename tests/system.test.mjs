import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, basename } from "node:path";
import {
  ROOT,
  launchBrowser,
  loadCatalog,
  storyBodyOverflow,
  pageHorizontalOverflow,
} from "./helpers/catalog.mjs";

const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");

const walk = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = resolve(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

describe("system: package and artifacts", () => {
  it("package exports point at built files and there are no runtime dependencies", () => {
    const pkg = JSON.parse(read("package.json"));
    assert.equal(pkg.dependencies, undefined);
    for (const target of [
      pkg.exports["."]["import"],
      pkg.exports["."]["style"],
      pkg.exports["./styles.css"],
      pkg.exports["./core.css"],
      pkg.exports["./bundle.js"],
    ]) {
      assert.ok(existsSync(resolve(ROOT, target)), `missing export target ${target}`);
    }
    assert.equal(pkg.exports["./pele.js"], undefined, "Pele global bundle must not ship as an export");
    assert.ok(existsSync(resolve(ROOT, "system/dist/pele-esm/lazy.js")), "missing Pele lazy entry");
    assert.ok(pkg.files.includes("system/dist/"));
    assert.ok(pkg.scripts.test, "package.json must expose a test script");
  });

  it("dist CSS bundles contain the core components and core.css carries only the foundation", () => {
    const full = read("system/dist/ui-library.css");
    const core = read("system/dist/ui-library-core.css");
    for (const needle of [".btn", ".input", ".code-block", ".sidebar", ".mermaid"]) {
      assert.ok(full.includes(needle), `full CSS missing ${needle}`);
    }
    assert.ok(core.length < full.length, "core.css should be smaller than the full bundle");
    assert.ok(core.includes("--u:"), "core.css should carry the token foundation");
    assert.ok(!core.includes(".btn"), "core.css must not carry component styles");
  });

  it("every exported component name maps to a component directory", () => {
    const source = read("src/internal/exports.ts");
    const match = source.match(/export \{([^}]+)\};/);
    assert.ok(match, "exports.ts export list not found");
    const names = match[1].split(",").map((n) => n.trim()).filter(Boolean);
    const dirs = new Set(readdirSync(resolve(ROOT, "src/components"), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name));
    for (const name of names) {
      if (name === "resolveToken" || name === "ChartCatalog" || name === "Icons") continue;
      assert.ok(dirs.has(kebab(name)), `${name} has no src/components/${kebab(name)} directory`);
    }
  });

  it("every component directory ships at least one CSS file", () => {
    const root = resolve(ROOT, "src/components");
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name === "icon") continue; // internal icon registry, not a styled component
      const files = readdirSync(resolve(root, entry.name));
      assert.ok(files.some((f) => f.endsWith(".css")), `${entry.name} has no CSS file`);
    }
  });

  it("every catalog entry in groups.js has a story file", () => {
    const groupsSource = read("ports/web/groups.js");
    const names = [...groupsSource.matchAll(/"([A-Za-z]+)"/g)]
      .map((m) => m[1])
      .filter((n) => /^[A-Z]/.test(n));
    const storyFiles = new Set(
      walk(resolve(ROOT, "examples"))
        .filter((f) => f.endsWith(".stories.js"))
        .map((f) => basename(f)),
    );
    for (const name of new Set(names)) {
      assert.ok(storyFiles.has(`${kebab(name)}.stories.js`), `no story file for ${name}`);
    }
  });
});

describe("system: tokens and scales", () => {
  it("defines the single --u scale and the shared control heights", () => {
    const tokens = read("src/styles/tokens.css");
    assert.match(tokens, /--u:\s*0\.25rem/);
    assert.match(tokens, /--control-height-sm:\s*calc\(var\(--u\) \* 6\)/);
    assert.match(tokens, /--control-height-md:\s*calc\(var\(--u\) \* 7\)/);
    assert.match(tokens, /--control-height-lg:\s*calc\(var\(--u\) \* 8\.5\)/);
    assert.match(tokens, /--control-height:\s*var\(--control-height-md\)/);
    assert.match(tokens, /--page-width-xs:\s*480px/);
    assert.match(tokens, /--page-width-2xl:\s*1536px/);
    assert.match(tokens, /--page-width-full:\s*none/);
  });

  it("keeps explicit compact and touch contexts and no automatic coarse sizing", () => {
    const scales = read("src/styles/scales.css");
    assert.match(scales, /\[data-density="compact"\]/);
    assert.match(scales, /\[data-input="touch"\]/);
    assert.doesNotMatch(scales, /pointer:\s*coarse/, "controls must not resize automatically on coarse pointers");
  });

  it("defines light and dark theme scopes", () => {
    const themes = read("src/styles/themes.css");
    assert.match(themes, /data-theme/);
    assert.match(themes, /:root/);
  });
});

describe("system: catalog integration", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(async () => {
    await browser.close();
  });

  it("renders every story with no errors and no sideways scroll on desktop or mobile", async () => {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const loaded = await loadCatalog(browser, { viewport });
      try {
        const count = await loaded.page.locator(".story").count();
        assert.ok(count >= 61, `expected at least 61 stories at ${viewport.width}px, got ${count}`);
        assert.deepEqual(loaded.errors, []);
        assert.equal(await pageHorizontalOverflow(loaded.page), 0);
        const overflows = await storyBodyOverflow(loaded.page);
        assert.ok(
          overflows.every((v) => v <= 1),
          `story-body overflow at ${viewport.width}px: ${JSON.stringify(overflows.filter((v) => v > 1))}`,
        );
      } finally {
        await loaded.close();
      }
    }
  });

  it("sidebar settings drive layout, scale, theme, density and touch", async () => {
    const loaded = await loadCatalog(browser, { viewport: { width: 1440, height: 900 } });
    const { page } = loaded;
    try {
      const layout = page.locator("#page-layout");
      assert.ok(await page.locator('aside #sidebar-controls #page-layout.native-select').count() === 1);
      assert.equal(await layout.locator("xpath=ancestor::*[contains(@class,'native-select-wrapper')]").count(), 1);
      await page.selectOption("#page-layout", "page-xs");
      assert.ok(await page.locator("#catalog.page-xs").count() === 1);
      await page.selectOption("#page-layout", "page-lg");
      assert.ok(await page.locator("#catalog.page-lg").count() === 1);

      const langOptions = await page.locator("#lang-select option").evaluateAll((els) =>
        els.map((el) => el.value),
      );
      assert.deepEqual(langOptions, ["en-US", "en", "es", "es-AR", "es-ES"]);

      await page.fill("#u-input", "6");
      assert.equal(await page.locator("#readout").textContent(), "u = 6px");
      assert.equal(await page.evaluate(() => document.documentElement.dataset.u), "6");
      await page.fill("#u-input", "4");

      const probeHeight = () =>
        page.evaluate(() => {
          const el = document.createElement("button");
          el.className = "btn";
          el.type = "button";
          el.textContent = "Probe";
          document.body.append(el);
          const h = el.getBoundingClientRect().height;
          el.remove();
          return Math.round(h);
        });

      assert.equal(await probeHeight(), 28);
      await page.click("#density-toggle");
      assert.equal(await page.evaluate(() => document.documentElement.dataset.density), "compact");
      assert.equal(await probeHeight(), 21);
      await page.click("#density-toggle");
      assert.equal(await probeHeight(), 28);

      await page.click("#touch");
      assert.equal(await page.evaluate(() => document.documentElement.dataset.input), "touch");
      assert.equal(await probeHeight(), 44);
      await page.click("#touch");

      const beforeTheme = await page.evaluate(() => document.documentElement.dataset.theme);
      await page.click("#theme");
      const afterTheme = await page.evaluate(() => document.documentElement.dataset.theme);
      assert.notEqual(afterTheme, beforeTheme);
      await page.click("#theme");
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), beforeTheme);

      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });

  it("search opens the Command dialog and collapses through group toggles", async () => {
    const loaded = await loadCatalog(browser, { viewport: { width: 1440, height: 900 } });
    const { page } = loaded;
    try {
      await page.click("#search-cmd");
      await page.waitForTimeout(250);
      const dialogVisible = await page.evaluate(() => {
        const el = document.querySelector("#component-search-dialog");
        return Boolean(el && !el.hidden && el.getBoundingClientRect().width > 0);
      });
      assert.ok(dialogVisible, "search dialog should open");
      await page.fill("#component-search-dialog .command-input", "zzzznope");
      await page.waitForTimeout(200);
      assert.equal(await page.locator("#component-search-dialog .command-item:visible").count(), 0);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
      const closed = await page.evaluate(() => {
        const el = document.querySelector("#component-search-dialog");
        return Boolean(el?.hidden) || getComputedStyle(el).display === "none";
      });
      assert.ok(closed, "Escape should close the search dialog");

      await page.click("#sidebar-collapse");
      await page.waitForTimeout(150);
      assert.ok(await page.evaluate(() => document.body.hasAttribute("data-sidebar-collapsed")));
      assert.equal(
        await page.evaluate(() => getComputedStyle(document.querySelector("#sidebar-controls")).display),
        "none",
      );
      await page.click("#sidebar-collapse");
      assert.deepEqual(loaded.errors, []);
    } finally {
      await loaded.close();
    }
  });
});
