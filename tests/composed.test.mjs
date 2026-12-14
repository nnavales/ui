import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { launchBrowser, loadCatalog, storyBodyOverflow } from "./helpers/catalog.mjs";

const DESKTOP = { width: 1280, height: 800 };
const MOBILE = { width: 390, height: 844 };

function assertNoErrors(errors, label) {
  assert.deepEqual(errors, [], `${label}: expected no pageerrors/console.errors, got ${JSON.stringify(errors)}`);
}

function assertStoryOverflow(overflows, label) {
  assert.ok(
    Array.isArray(overflows) && overflows.length >= 1,
    `${label}: expected at least one .story-body, got ${JSON.stringify(overflows)}`,
  );
  for (const overflow of overflows) {
    assert.ok(overflow <= 1, `${label}: .story-body overflow ${overflow}px > 1px (${JSON.stringify(overflows)})`);
  }
}

async function assertBoxPositive(locator, label) {
  const box = await locator.boundingBox();
  assert.ok(box, `${label}: expected a bounding box`);
  assert.ok(box.width > 0, `${label}: expected width > 0, got ${box.width}`);
  assert.ok(box.height > 0, `${label}: expected height > 0, got ${box.height}`);
  return box;
}

describe("composed catalog entries", { concurrency: false }, () => {
  let browser;

  before(async () => {
    browser = await launchBrowser();
  });

  after(async () => {
    await browser?.close();
  });

  describe("Introduction", () => {
    it("renders heading and text at 390px with no overflow or errors", async () => {
      const loaded = await loadCatalog(browser, { only: "introduction", viewport: MOBILE });
      try {
        const { page, errors } = loaded;
        const heading = page.locator(".story-body h1").first();
        assert.equal((await heading.innerText()).trim(), "UI Library");

        const bodyText = await page.locator(".story-body").first().innerText();
        assert.match(bodyText, /All examples come from/);
        assert.match(bodyText, /examples\//);

        assertStoryOverflow(await storyBodyOverflow(page), "introduction@390");
        assertNoErrors(errors, "introduction");
      } finally {
        await loaded.close();
      }
    });
  });

  describe("Mermaid", () => {
  it("renders every diagram type as svg with the Pele engine and follows the theme without re-render", { timeout: 120000 }, async () => {
    const loaded = await loadCatalog(browser, { only: "mermaid", viewport: DESKTOP });
    try {
      const { page, errors } = loaded;
      await page.waitForFunction(
        () => document.querySelectorAll(".mermaid-render svg").length >= 30,
        null,
        { timeout: 30000 },
      );
      const info = await page.evaluate(() =>
        [...document.querySelectorAll(".mermaid")].map((host) => {
          const svg = host.querySelector(".mermaid-render svg");
          const rect = svg?.getBoundingClientRect();
          return {
            rendered: host.hasAttribute("data-rendered"),
            svgW: rect ? Math.round(rect.width) : 0,
            svgH: rect ? Math.round(rect.height) : 0,
          };
        }),
      );
      assert.ok(info.length >= 30, `expected at least 30 diagram types, got ${info.length}`);
      for (const item of info) {
        assert.ok(item.rendered && item.svgW > 0 && item.svgH > 0, JSON.stringify(item));
      }
      const peleInfo = await page.evaluate(() => ({
        hasPeleGlobal: typeof window.pele?.mount === "function",
        hasMermaidGlobal: typeof window.mermaid?.render === "function",
        svgClasses: [...document.querySelectorAll(".mermaid-render svg.pele")].map((svg) => svg.getAttribute("class")),
      }));
      assert.ok(!peleInfo.hasPeleGlobal, "Pele global bundle must not be loaded; the lazy ESM entry is used instead");
      assert.ok(!peleInfo.hasMermaidGlobal, "upstream Mermaid must not be loaded");
      assert.ok(peleInfo.svgClasses.every((cls) => (cls ?? "").includes("pele")), JSON.stringify(peleInfo.svgClasses));
      const themeVars = await page.evaluate(() => {
        const probe = document.querySelector(".mermaid-render svg");
        const style = getComputedStyle(probe);
        return {
          bg: style.getPropertyValue("--pele-bg").trim(),
          fg: style.getPropertyValue("--pele-fg").trim(),
          surface: style.getPropertyValue("--pele-surface").trim(),
          border: style.getPropertyValue("--pele-border").trim(),
          accent: style.getPropertyValue("--pele-accent").trim(),
          font: style.getPropertyValue("--pele-font").trim(),
        };
      });
      for (const [key, value] of Object.entries(themeVars)) {
        assert.ok(value && value !== "transparent", `missing --pele theme value ${key}`);
      }
      assert.notEqual(themeVars.bg, "#ffffff", "dark theme should map --pele-bg to the bg token");
      // Theming lives in mermaid.css, not in themes.css and not in JS:
      // .mermaid declares --pele-* referencing the theme tokens, and no
      // inline style or script resolution is involved.
      const inlineTheme = await page.evaluate(() => {
        const host = document.querySelector(".mermaid");
        const rootStyle = getComputedStyle(document.documentElement);
        return {
          hostBg: host.style.getPropertyValue("--pele-bg"),
          hostAccent: host.style.getPropertyValue("--pele-accent"),
          computedBg: getComputedStyle(host).getPropertyValue("--pele-bg").trim(),
          computedAccent: getComputedStyle(host).getPropertyValue("--pele-accent").trim(),
          rootBg: rootStyle.getPropertyValue("--pele-bg").trim(),
          rootAccent: rootStyle.getPropertyValue("--pele-accent").trim(),
        };
      });
      assert.equal(inlineTheme.hostBg, "", "component must not write --pele-* inline");
      assert.equal(inlineTheme.hostAccent, "", "component must not write --pele-* inline");
      assert.ok(inlineTheme.computedBg && inlineTheme.computedAccent, ".mermaid should declare --pele-* in CSS");
      assert.equal(inlineTheme.rootBg, "", "themes.css must not define --pele-bg");
      assert.equal(inlineTheme.rootAccent, "", "themes.css must not define --pele-accent");

      const darkBg = themeVars.bg;
      await page.click("#theme");
      await page.waitForTimeout(800);
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "light");
      assert.ok((await page.locator(".mermaid-render svg").count()) >= 30);
      const lightBg = await page.evaluate(() => {
        const svg = document.querySelector(".mermaid-render svg");
        return getComputedStyle(svg).getPropertyValue("--pele-bg").trim();
      });
      assert.notEqual(lightBg, darkBg, "--pele-bg should follow the theme tokens on theme change");
      // Surface mapping reuses theme tokens directly: bg on the host and
      // diagram, surface on nodes, hover on subgraphs. Only the border is
      // an fg tint, because --border is too faint as an SVG stroke.
      const tinted = await page.evaluate(() => {
        const host = document.querySelector(".mermaid");
        const svg = host.querySelector("svg");
        const style = getComputedStyle(svg);
        const hostStyle = getComputedStyle(host);
        const fills = new Set();
        svg.querySelectorAll('[fill]').forEach((el) => fills.add(getComputedStyle(el).fill));
        return {
          bg: style.getPropertyValue("--pele-bg").trim(),
          surface: style.getPropertyValue("--pele-surface").trim(),
          surfaceAlt: style.getPropertyValue("--pele-surface-alt").trim(),
          border: style.getPropertyValue("--pele-border").trim(),
          hostBg: hostStyle.backgroundColor,
          fills: [...fills],
        };
      });
      assert.ok(tinted.surface && tinted.surface !== tinted.bg, "node surface should differ from diagram bg");
      assert.ok(tinted.surfaceAlt && tinted.surfaceAlt !== tinted.surface, "subgraph surface should differ from node surface");
      assert.ok(tinted.border, "node border should resolve from a token");
      assert.ok(tinted.fills.some((fill) => fill !== tinted.bg && fill !== "none"), "nodes should paint with a fill distinct from the diagram bg");
      assert.ok(tinted.bg, "diagram bg should resolve to the theme bg token");
      const cssText = readFileSync(resolve("src/components/mermaid/mermaid.css"), "utf8");
      assert.ok(cssText.includes("--pele-bg: var(--bg)"), "diagram bg should reuse --bg directly");
      assert.ok(cssText.includes("--pele-surface: var(--surface)"), "node surface should reuse --surface directly");
      assert.ok(cssText.includes("--pele-surface-alt: var(--hover)"), "subgraph surface should reuse --hover directly");
      assert.ok(cssText.includes("background: var(--bg)"), "host should sit on --bg like the page");
      const series = await page.evaluate(() => {
        const svg = document.querySelector(".mermaid-render svg");
        const style = getComputedStyle(svg);
        return [1, 2, 3, 4, 5, 6, 7, 8].map((n) => style.getPropertyValue(`--pele-series-${n}`).trim());
      });
      const css = readFileSync(resolve("src/components/mermaid/mermaid.css"), "utf8");
      for (const value of series) assert.ok(value, "every --pele-series-* should resolve");
      assert.ok(!/--pele-(series-\d|critical|accent):\s*var\(--(success|warning|destructive)\)/.test(css), "series and accent must not use semantic tokens");
      assert.ok(css.includes("--pele-border: color-mix(in srgb, var(--foreground)"), "border should follow the edge fg tint");
      const chartOrder = ["--accent-blue", "--accent-lilac", "--accent-rose", "--accent-red", "--accent-orange", "--accent-yellow", "--accent-green", "--accent-cyan"];
      for (let i = 0; i < chartOrder.length; i += 1) {
        assert.ok(css.includes(`--pele-series-${i + 1}: var(${chartOrder[i]})`), `series ${i + 1} should follow Chart order`);
      }
      assert.equal(await page.locator(".pele-zoom").count(), 0, "zoom widget must not render inside diagrams");
      const timeline = await page.evaluate(() => {
        const host = [...document.querySelectorAll(".mermaid")].find((h) => h.getAttribute("aria-label") === "Timeline");
        const svg = host.querySelector(".mermaid-render svg");
        const vb = (svg?.getAttribute("viewBox") || "").split(/\s+/).map(Number);
        const rect = svg?.getBoundingClientRect();
        return {
          texts: svg?.querySelectorAll("text").length || 0,
          scale: rect && vb[2] ? rect.width / vb[2] : 0,
          labels: [...svg.querySelectorAll("text")].map((t) => t.textContent.trim()).slice(0, 6),
        };
      });
      assert.ok(timeline.texts >= 5, `timeline should render labels, got ${timeline.texts}`);
      assert.ok(timeline.scale >= 0.6, `timeline should not shrink below readable scale, got ${timeline.scale}`);
      const mobileMinWidth = await page.evaluate(() => {
        const current = document.querySelector(".mermaid");
        const render = current.querySelector(".mermaid-render");
        return getComputedStyle(render).minWidth;
      });
      assert.ok(mobileMinWidth && mobileMinWidth !== "0px", `render min-width should force a readable floor, got ${mobileMinWidth}`);
      assertNoErrors(errors, "mermaid theme follow");
    } finally {
      await loaded.close();
    }
  });

  it("has no sideways story scroll on mobile", { timeout: 90000 }, async () => {
    const loaded = await loadCatalog(browser, { only: "mermaid", viewport: { width: 390, height: 844 } });
    try {
      const { page, errors } = loaded;
      await page.waitForFunction(
        () => document.querySelectorAll(".mermaid-render svg").length >= 30,
        null,
        { timeout: 30000 },
      );
      assert.ok((await storyBodyOverflow(page)).every((value) => value <= 1));
      assertNoErrors(errors, "mermaid mobile");
    } finally {
      await loaded.close();
    }
  });

  describe("DataTable", () => {
    it("renders structure and states with a sticky header and scrollable body", async () => {
      const loaded = await loadCatalog(browser, { only: "datatable", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        const hosts = page.locator(".data-table");
        assert.equal(await hosts.count(), 3, "expected scrollable main, empty and wide demos");
        assert.equal(await page.locator(".data-table-error").count(), 0, "no error strip anywhere");

        const main = hosts.first();
        assert.equal(await main.locator("tbody tr").count(), 30);
        assert.equal(
          await main.locator('th[data-sort-key="date"]').getAttribute("aria-sort"),
          "none",
        );
        assert.deepEqual(
          await main.locator('[data-selected="true"]').evaluateAll((els) => els.map((el) => el.dataset.id)),
          [],
          "no row starts selected",
        );
        assert.deepEqual(
          await main.locator('[data-highlighted="true"]').evaluateAll((els) => els.map((el) => el.dataset.id)),
          ["tx-4"],
        );

        const metrics = await main.locator(".data-table-scroll").first().evaluate((el) => ({
          maxHeight: getComputedStyle(el).maxHeight,
          scrollOverflow: el.scrollHeight > el.clientHeight,
          overflowY: getComputedStyle(el).overflowY,
          headInScroll: el.contains(el.closest(".data-table").querySelector("thead")),
          headBorderBottom: getComputedStyle(el.closest(".data-table").querySelector("thead th")).borderBottomWidth,
          tableLayout: getComputedStyle(el.querySelector("table")).tableLayout,
          firstRowHeight: el.querySelector("tbody tr").getBoundingClientRect().height,
          widths: (() => {
            const table = el.querySelector("table");
            const tableW = table.getBoundingClientRect().width;
            const cells = [...el.querySelectorAll("tbody tr")[0].children];
            return {
              tableW,
              cellsSum: cells.reduce((sum, cell) => sum + cell.getBoundingClientRect().width, 0),
              montoPct: cells[5].getBoundingClientRect().width / tableW,
            };
          })(),
          badgeBgs: [...new Set([...el.querySelectorAll(".badge")].map((b) => getComputedStyle(b).backgroundColor))],
          cellBorders: (() => {
            const cells = el.querySelectorAll("tbody tr")[0].children;
            return {
              middle: getComputedStyle(cells[3]).borderRightWidth,
              first: getComputedStyle(cells[0]).borderLeftWidth,
              last: getComputedStyle(cells[cells.length - 1]).borderRightWidth,
              headTop: getComputedStyle(el.closest(".data-table").querySelector("thead th")).borderTopWidth,
              headLeftShadow: getComputedStyle(el.closest(".data-table").querySelector("thead th")).boxShadow,
              hostRightLine: (() => { const cs = getComputedStyle(el.closest(".data-table"), "::after"); return `${cs.width}:${cs.backgroundColor}`; })(),
              lastRowBottom: getComputedStyle(el.querySelectorAll("tbody tr")[el.querySelectorAll("tbody tr").length - 1].lastElementChild).borderBottomWidth,
            };
          })(),
          hostRadius: getComputedStyle(el.closest(".data-table")).borderTopLeftRadius,
          hostShadow: getComputedStyle(el.closest(".data-table")).boxShadow,
          badgeRadius: getComputedStyle(el.querySelector(".badge")).borderTopLeftRadius,
          selectedBg: el.querySelector('[data-selected="true"]') ? getComputedStyle(el.querySelector('[data-selected="true"]')).backgroundColor : null,
          highlightedBg: getComputedStyle(el.querySelector('[data-highlighted="true"]')).backgroundColor,
        }));
        assert.equal(metrics.maxHeight, "360px", "bounded height keeps the scroll inside the table");
        assert.equal(metrics.overflowY, "auto");
        assert.equal(metrics.headInScroll, true, "header travels with the single table inside the scroll area");
        assert.equal(metrics.headBorderBottom, "1px");
        assert.equal(metrics.tableLayout, "fixed");
        assert.equal(metrics.firstRowHeight, 28, `rows total exactly one control height including border, got ${metrics.firstRowHeight}px`);
        assert.ok(
          Math.abs(metrics.widths.cellsSum - metrics.widths.tableW) <= 2,
          `columns span the full table width: ${JSON.stringify(metrics.widths)}`,
        );
        assert.ok(
          Math.abs(metrics.widths.montoPct - 0.1) <= 0.02,
          `assigned 10% column holds its share: ${JSON.stringify(metrics.widths)}`,
        );
        assert.deepEqual(metrics.badgeBgs.length, 1, `badges share one neutral treatment: ${JSON.stringify(metrics.badgeBgs)}`);
        assert.equal(metrics.hostRadius, "8px", "whole contour takes the system radius once, on the host");
        assert.match(metrics.hostShadow, /inset/, "host outer frame is the edge shadow");
        assert.equal(metrics.cellBorders.middle, "1px", "cells have vertical borders");
        assert.equal(metrics.cellBorders.first, "0px", "left edge comes from the host edge ring, not a direct border");
        assert.equal(metrics.cellBorders.last, "0px", "right edge comes from the host edge ring, not a direct border");
        assert.equal(metrics.cellBorders.headTop, "1px", "header row has a top border");
        assert.match(metrics.cellBorders.headLeftShadow, /1px 0px 0px 0px inset/, "header left side paints over its background");
        assert.match(metrics.cellBorders.hostRightLine, /^1px:rgb\(/, "right side line lives on the host where the edge ring is");
        assert.equal(metrics.cellBorders.lastRowBottom, "0px", "bottom edge is the host ring alone, no double line");
        assert.equal(metrics.badgeRadius, "4px", "badges use the tighter table radius");
        assert.equal(metrics.selectedBg, null, "no preset selection");
        assert.ok(metrics.highlightedBg, "highlighted row paints");

        // Numeric columns share the right edge; the component-defined
        // select and options columns share the center.
        const alignment = await main.evaluate((hostEl) => {
          const textRect = (el) => {
            const node = [...el.querySelectorAll("*"), el].map((n) => [...n.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim())).find(Boolean);
            if (!node) return null;
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getBoundingClientRect();
          };
          const center = (r) => (r.left + r.right) / 2;
          const row = hostEl.querySelector("tbody tr");
          const montoHead = hostEl.querySelector('th[data-sort-key="amount"] .data-table-sort');
          const montoCell = row.children[5];
          const opcionesHead = hostEl.querySelectorAll("thead th")[12];
          const actions = row.children[12].querySelector(".data-table-actions");
          const selectHead = hostEl.querySelector("thead th[data-check] input");
          const selectCell = row.children[0].querySelector("input[type='checkbox']");
          return {
            montoDelta: Math.abs(textRect(montoHead).right - textRect(montoCell).right),
            opcionesDelta: Math.abs(center(opcionesHead.getBoundingClientRect()) - center(actions.getBoundingClientRect())),
            selectDelta: Math.abs(center(selectHead.getBoundingClientRect()) - center(selectCell.getBoundingClientRect())),
          };
        });
        assert.ok(alignment.montoDelta <= 2, `monto header aligns with values: ${JSON.stringify(alignment)}`);
        assert.ok(alignment.opcionesDelta <= 2, `opciones actions center with header: ${JSON.stringify(alignment)}`);
        assert.ok(alignment.selectDelta <= 2, `select checks center with header: ${JSON.stringify(alignment)}`);
        const trashCenter = await main.evaluate((hostEl) => {
          const cell = hostEl.querySelector("tbody tr").children[12];
          const svg = cell.querySelector("svg").getBoundingClientRect();
          const rect = cell.getBoundingClientRect();
          return { dx: Math.abs((svg.left + svg.right) / 2 - (rect.left + rect.right) / 2), dy: Math.abs((svg.top + svg.bottom) / 2 - (rect.top + rect.bottom) / 2) };
        });
        assert.ok(trashCenter.dx <= 1 && trashCenter.dy <= 1, `trash icon sits at the cell center: ${JSON.stringify(trashCenter)}`);

        assert.match(await page.locator(".data-table-empty").innerText(), /No transactions/);

        assert.equal(metrics.scrollOverflow, true, "30 rows overflow the bounded scrollport");
        const definedWidths = await main.evaluate((hostEl) => ({
          select: hostEl.querySelector("tbody td[data-check]").getBoundingClientRect().width,
          options: hostEl.querySelector("tbody td[data-options]").getBoundingClientRect().width,
        }));
        assert.ok(definedWidths.select <= 64, `select column hugs its checkbox: ${JSON.stringify(definedWidths)}`);
        assert.ok(definedWidths.options <= 64, `options column hugs its single button: ${JSON.stringify(definedWidths)}`);
        const headerTops = await main.locator("thead th").evaluateAll((ths) =>
          ths.flatMap((th) => {
            const node = [...(th.querySelector("button") ?? th).childNodes].find(
              (n) => n.nodeType === 3 && n.textContent.trim(),
            );
            if (!node) return [];
            const range = document.createRange();
            range.selectNodeContents(node);
            return [range.getBoundingClientRect().top];
          }),
        );
        assert.ok(
          Math.max(...headerTops) - Math.min(...headerTops) <= 0.5,
          `all header texts share one baseline: ${JSON.stringify(headerTops)}`,
        );
        assert.equal(
          await main.locator("thead th").first().evaluate((el) => getComputedStyle(el).fontSize),
          "13px",
          "header and body share the 13px table text size",
        );
        assert.equal(
          await main.locator("tbody td").first().evaluate((el) => getComputedStyle(el).fontSize),
          "13px",
        );
        assert.equal(
          await main.locator("thead th[data-options]").getAttribute("aria-label"),
          "Options",
          "options header carries the localized name without visible text",
        );
        const wideMetrics = await hosts.nth(2).locator(".data-table-scroll").evaluate((el) => ({
          tableWidth: el.querySelector("table").getBoundingClientRect().width,
          hOverflow: el.scrollWidth - el.clientWidth,
        }));
        assert.ok(wideMetrics.tableWidth >= 900, `wide story breaks out of the page column, got ${wideMetrics.tableWidth}px`);
        assert.ok(wideMetrics.hOverflow <= 1, `wide story needs no internal horizontal scroll: ${JSON.stringify(wideMetrics)}`);
        assert.equal(
          await main.locator(".data-table-to-top svg").evaluate((el) => getComputedStyle(el).width),
          "20px",
          "back-to-top icon renders larger than the button default",
        );
        assert.equal(
          await main.locator(".data-table-to-top").evaluate((el) => {
            el.hidden = false;
            const h = el.getBoundingClientRect().height;
            el.hidden = true;
            return h;
          }),
          32,
          "back-to-top button runs a bit larger than a control",
        );
        assertNoErrors(errors, "datatable structure");
      } finally {
        await loaded.close();
      }
    });

    it("cycles sort, selects ranges with Shift and clears with Escape", async () => {
      const loaded = await loadCatalog(browser, { only: "datatable", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        const main = page.locator(".data-table").first();
        await main.evaluate((el) => {
          window.__dtLog = [];
          el.addEventListener("datatablesortchange", (e) =>
            window.__dtLog.push(`sort:${e.detail.key}:${e.detail.direction}`),
          );
          el.addEventListener("datatableselectionchange", (e) =>
            window.__dtLog.push(`sel:${e.detail.selectedIds.join(",")}`),
          );
        });

        // Sort cycle from the unsorted default: desc -> asc -> none (restored).
        const dateSort = main.locator('th[data-sort-key="date"] .data-table-sort');
        await dateSort.click();
        assert.equal(await main.locator('th[data-sort-key="date"]').getAttribute("aria-sort"), "descending");
        await dateSort.click();
        assert.equal(await main.locator('th[data-sort-key="date"]').getAttribute("aria-sort"), "ascending");
        await dateSort.click();
        assert.equal(await main.locator('th[data-sort-key="date"]').getAttribute("aria-sort"), null);
        assert.equal(
          await main.locator("tbody tr[data-id]").first().getAttribute("data-id"),
          "tx-1",
          "clearing the sort restores the initial row order",
        );

        // Shift+click selects the range; the header box goes indeterminate.
        const boxes = main.locator('tbody tr input[type="checkbox"]');
        await boxes.first().click();
        await boxes.nth(3).click({ modifiers: ["Shift"] });
        // The restored order starts at tx-1, so the Shift range is tx-1..tx-4.
        assert.deepEqual(
          await main.locator('[data-selected="true"]').evaluateAll((els) => els.map((el) => el.dataset.id)),
          ["tx-1", "tx-2", "tx-3", "tx-4"],
        );
        assert.equal(
          await main.locator("thead th[data-check] input").evaluate((el) => el.indeterminate),
          true,
        );

        await page.keyboard.press("Escape");
        await page.waitForFunction(
          () => document.querySelector(".data-table")?.querySelectorAll('[data-selected="true"]').length === 0,
          null,
          { timeout: 5000 },
        );

        const log = await page.evaluate(() => window.__dtLog);
        assert.ok(log.includes("sort:date:descending"), JSON.stringify(log));
        assert.ok(log.includes("sort:date:ascending"), JSON.stringify(log));
        assert.ok(log.includes("sort:null:null"), JSON.stringify(log));
        assert.ok(log.includes("sel:tx-1,tx-2,tx-3,tx-4"), JSON.stringify(log));
        assertNoErrors(errors, "datatable interactions");
      } finally {
        await loaded.close();
      }
    });

    it("story demo deletes, toggles status and sorts for real", async () => {
      const loaded = await loadCatalog(browser, { only: "datatable", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        const main = page.locator(".data-table").first();
        const rowById = (id) => main.locator(`tr[data-id="${id}"]`);

        // Delete: the row leaves the DOM.
        await rowById("tx-3").locator("[data-action='delete']").click();
        assert.equal(await rowById("tx-3").count(), 0);

        // Clickable value: the status button toggles Confirmado/Pendiente.
        const status = rowById("tx-4").locator("[data-action='toggle-status']");
        assert.equal((await status.innerText()).trim(), "Confirmado");
        await status.click();
        assert.equal((await rowById("tx-4").locator("[data-action='toggle-status']").innerText()).trim(), "Pendiente");

        // Truncation: hovering a clipped value reveals the full text.
        await rowById("tx-7").locator(".data-table-truncate").first().hover();
        const tip = page.locator(".tooltip-content:visible");
        await tip.waitFor({ state: "visible", timeout: 5000 });
        assert.equal((await tip.innerText()).trim(), "Streaming subscription");
        await page.mouse.move(0, 0);

        await rowById("tx-4").locator("[data-action='toggle-status']").hover();
        await tip.waitFor({ state: "visible", timeout: 5000 });
        assert.equal((await tip.innerText()).trim(), "Pendiente");
        await page.mouse.move(0, 0);

        await rowById("tx-5").locator("td").nth(7).hover();
        await tip.waitFor({ state: "visible", timeout: 5000 });
        assert.equal((await tip.innerText()).trim(), "1.045,00");
        await page.mouse.move(0, 0);

        // Values that fit get no tooltip.
        await rowById("tx-1").locator("td").nth(1).hover();
        await page.waitForTimeout(600);
        assert.equal(await page.locator(".tooltip-content:visible").count(), 0);
        await page.mouse.move(0, 0);

        // Sort: the consumer comparator reorders rows by amount.
        const firstDataId = () =>
          main.locator("tbody tr[data-id^='tx-']").first().getAttribute("data-id");
        await main.locator('th[data-sort-key="amount"] .data-table-sort').click();
        assert.equal(await firstDataId(), "tx-1", "descending by amount starts at the largest");
        await main.locator('th[data-sort-key="amount"] .data-table-sort').click();
        assert.equal(await firstDataId(), "tx-8", "ascending by amount starts at the smallest");
        assertNoErrors(errors, "datatable story actions");
      } finally {
        await loaded.close();
      }
    });

    it("scrolls wide tables inside the story on mobile without sideways page scroll", async () => {
      const loaded = await loadCatalog(browser, { only: "datatable", viewport: MOBILE });
      try {
        const { page, errors } = loaded;
        assertStoryOverflow(await storyBodyOverflow(page), "datatable@390");
        const metrics = await page.locator(".data-table-scroll").first().evaluate((el) => ({
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        }));
        assert.ok(metrics.scrollWidth > metrics.clientWidth, JSON.stringify(metrics));
        assertNoErrors(errors, "datatable@390");
      } finally {
        await loaded.close();
      }
    });
  });
});

describe("AmbientBackground", () => {
    it("creates a sized canvas in the hero and rebuilds it on theme toggle", async () => {
      const loaded = await loadCatalog(browser, { only: "ambientbackground", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        const hero = page.locator(".story-body .ambient.hero").first();
        assert.equal(await hero.count(), 1, "expected the story ambient hero host");

        const canvases = hero.locator("canvas");
        assert.ok((await canvases.count()) >= 1, "expected at least one canvas inside the hero");
        await assertBoxPositive(canvases.first(), "ambient canvas before theme toggle");

        const themeBefore = await page.evaluate(() => document.documentElement.dataset.theme);
        const themeAfter = themeBefore === "dark" ? "light" : "dark";
        await page.locator("#theme").click();
        await page.waitForFunction(
          (expected) => document.documentElement.dataset.theme === expected,
          themeAfter,
          { timeout: 5000 },
        );
        await page.waitForTimeout(500);

        assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), themeAfter);
        assert.ok((await canvases.count()) >= 1, "expected canvas to still be present after theme toggle");
        await assertBoxPositive(canvases.first(), "ambient canvas after theme toggle");
        assertNoErrors(errors, "ambientbackground theme toggle");
      } finally {
        await loaded.close();
      }
    });

    it("has no story-body overflow at 390px", async () => {
      const loaded = await loadCatalog(browser, { only: "ambientbackground", viewport: MOBILE });
      try {
        const { page, errors } = loaded;
        assert.ok(
          (await page.locator(".story-body .ambient.hero canvas").count()) >= 1,
          "expected a canvas inside the hero at mobile width",
        );
        assertStoryOverflow(await storyBodyOverflow(page), "ambientbackground@390");
        assertNoErrors(errors, "ambientbackground@390");
      } finally {
        await loaded.close();
      }
    });
  });

  describe("Chart", () => {
    const chartSvg = ".story-body .chart-card-canvas svg";

    it("renders chart cards with svg and tracks container resize to 320px", { timeout: 60000 }, async () => {
      const loaded = await loadCatalog(browser, { only: "chart", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        await page.waitForSelector(chartSvg, { state: "attached", timeout: 20000 });

        const cards = page.locator(".story-body .chart-card");
        assert.ok((await cards.count()) >= 1, "expected at least one .chart-card");

        const firstCard = cards.first();
        const svg = firstCard.locator(".chart-card-canvas svg").first();
        await svg.waitFor({ state: "attached", timeout: 20000 });
        const before = await assertBoxPositive(svg, "chart svg before resize");

        try {
          await firstCard.evaluate((el) => {
            el.style.width = "320px";
            el.style.maxWidth = "100%";
          });
          await page.waitForTimeout(400);
          await page.waitForFunction(
            (beforeWidth) => {
              const el = document.querySelector(".story-body .chart-card .chart-card-canvas svg");
              return !!el && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().width < beforeWidth;
            },
            before.width,
            { timeout: 5000 },
          );
          const after = await assertBoxPositive(svg, "chart svg after resize to 320px");
          assert.ok(
            after.width < before.width,
            `expected svg width to shrink after resize: before=${before.width} after=${after.width}`,
          );
          // The narrow layout must be container-driven: at a wide viewport a
          // 320px card reflows its header to the stacked areas and shrinks
          // the canvas block size, like a small viewport would.
          const narrow = await firstCard.evaluate((card) => {
            const header = card.querySelector(".chart-card-header");
            const canvas = card.querySelector(".chart-card-canvas");
            return {
              areas: header ? getComputedStyle(header).gridTemplateAreas : "",
              canvasHeight: canvas ? canvas.getBoundingClientRect().height : 0,
            };
          });
          assert.match(narrow.areas, /"title"\s+"desc"/, "header stacks at container width 320px");
          assert.ok(narrow.canvasHeight <= 185, `canvas shrinks at narrow container, got ${narrow.canvasHeight}`);
        } finally {
          await firstCard.evaluate((el) => {
            el.style.width = "";
            el.style.maxWidth = "";
          }).catch(() => {});
          await page.waitForTimeout(400);
        }

        assertNoErrors(errors, "chart render/resize");
      } finally {
        await loaded.close();
      }
    });

    it("has a named legend toggle and expand button that opens the modal", { timeout: 60000 }, async () => {
      const loaded = await loadCatalog(browser, { only: "chart", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        await page.waitForSelector(chartSvg, { state: "attached", timeout: 20000 });

        const firstCard = page.locator(".story-body .chart-card").first();
        const title = (await firstCard.locator(".chart-card-title").innerText()).trim();

        const legendItems = firstCard.locator(".chart-card-legend-item");
        assert.ok((await legendItems.count()) >= 1, "expected at least one legend item in the first chart card");
        const firstLegend = legendItems.first();
        assert.ok(((await firstLegend.innerText()) || "").trim().length > 0, "expected legend item text");
        assert.equal(await firstLegend.getAttribute("aria-pressed"), "true");
        await firstLegend.click();
        await page.waitForTimeout(200);
        assert.equal(
          await firstLegend.getAttribute("aria-pressed"),
          "false",
          "expected legend toggle to flip aria-pressed to false",
        );
        await firstLegend.click();
        await page.waitForTimeout(200);
        assert.equal(await firstLegend.getAttribute("aria-pressed"), "true");

        const expand = firstCard.getByRole("button", { name: /expand/i });
        assert.equal(await expand.count(), 1, "expected one expand button with accessible name /expand/i");
        assert.match(await expand.getAttribute("aria-label"), /expand/i);

        await expand.click();
        const modal = page.locator("#chart-card-modal");
        await modal.waitFor({ state: "visible", timeout: 5000 });
        assert.equal(await modal.getAttribute("hidden"), null, "expected modal hidden attribute to be removed");
        const panel = page.locator("#chart-card-modal .chart-card-modal-panel[role='dialog']");
        assert.equal(await panel.count(), 1, "expected a dialog panel inside the chart modal");
        assert.equal(((await page.locator("#chart-card-modal .chart-card-title").innerText()) || "").trim(), title);
        await assertBoxPositive(
          page.locator("#chart-card-modal .chart-card-canvas svg").first(),
          "chart svg inside expanded modal",
        );

        await page.keyboard.press("Escape");
        await modal.waitFor({ state: "hidden", timeout: 5000 });

        assertNoErrors(errors, "chart legend/expand");
      } finally {
        await loaded.close();
      }
    });

    it("has no story-body overflow at 390px", { timeout: 60000 }, async () => {
      const loaded = await loadCatalog(browser, { only: "chart", viewport: MOBILE });
      try {
        const { page, errors } = loaded;
        await page.waitForSelector(chartSvg, { state: "attached", timeout: 20000 });
        await assertBoxPositive(
          page.locator(".story-body .chart-card .chart-card-canvas svg").first(),
          "chart svg at 390px",
        );
        assertStoryOverflow(await storyBodyOverflow(page), "chart@390");
        assertNoErrors(errors, "chart@390");
      } finally {
        await loaded.close();
      }
    });
  });

  describe("Paper", () => {
    it("renders a document model with cover, nested sections and escaped text", async () => {
      const loaded = await loadCatalog(browser, { only: "paper", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        const body = page.locator(".story-body");
        assert.equal((await body.locator(".pdf-cover-title").innerText()).trim(), "Título primario: secundario en gris");
        assert.equal((await body.locator(".pdf-cover-title-secondary").innerText()).trim(), "secundario en gris");
        assert.match(await body.locator(".paper-header-title").innerText(), /bloque inicial/);
        assert.ok((await body.locator(".paper-header .badge").count()) >= 1, "header badges render");
        assert.equal(await body.locator(".pdf-cover-rule").count(), 1, "cover rule renders below the title");
        assert.match(await body.locator(".pdf-cover-authors").first().innerText(), /Autora Uno/);
        assert.equal(await body.locator(".pdf-cover-ambient").getAttribute("data-accent"), "#7c3aed");
        assert.equal(await body.locator(".pdf-cover-authors").count(), 2, "authors stack one above the other");
        assert.ok((await body.locator("h3.heading-3").count()) >= 2, "nested sections and heading blocks render at level 3");
        assert.ok((await body.locator("img.paper-image").count()) >= 2, "standalone and figure images render");
        assert.equal(await body.locator("figure.paper-figure").count(), 4, "chart, image, code and mermaid figures render");
        assert.ok((await body.locator(".paper-html").count()) >= 1, "free HTML block renders");
        assert.equal(await body.locator('a[href="https://example.com"]').count(), 1, "inline link renders as anchor");
        assert.ok((await body.locator(".mermaid .mermaid-source").count()) >= 1, "mermaid block renders its source");
        assert.match(await body.locator(".paper-mermaid-title").first().innerText(), /Diagrama de ejemplo/);
        assert.ok((await body.locator('.paper-section[style*="break-before"]').count()) >= 1, "pageBreakBefore applies a forced page break");
        assert.equal(await body.locator("#sec-2").count(), 1, "sections without id get a generated anchor");
        assert.equal(await body.locator("section script").count(), 0, "text is escaped, never parsed as markup");
        assert.match(await body.locator(".paper-section").first().innerText(), /<etiquetas>/);
        assert.ok((await body.locator(".paper-figure svg").count()) >= 1, "chart figure renders");
        assert.match(await body.locator(".code-block-content code").first().innerText(), /Paper\.render/);
        assert.equal(await body.locator('th[data-numeric=""]').count(), 1, "right-aligned column is marked");
        assertNoErrors(errors, "paper render");
      } finally {
        await loaded.close();
      }
    });
  });

  describe("DatePicker", () => {
    it("renders single/range/es triggers, opens, selects a day, and shows presets", { timeout: 60000 }, async () => {
      const loaded = await loadCatalog(browser, { only: "datepicker", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        const pickers = page.locator(".story-body .date-picker");
        const triggers = page.locator(".story-body .date-picker-trigger");
        assert.equal(await triggers.count(), 4, "expected 4 date-picker examples from the story");

        const hosts = await pickers.evaluateAll((els) =>
          els.map((el) => ({ mode: el.dataset.mode, lang: el.getAttribute("lang") })),
        );
        assert.deepEqual(hosts.map((h) => h.mode), ["single", "range", "range", "single"]);
        assert.equal(hosts.at(-1).lang, "es");

        const initialTexts = (await triggers.allInnerTexts()).map((t) => t.trim());
        assert.match(initialTexts[0], /November 15th, 2026/);
        assert.match(initialTexts[1], /November 10th, 2026 - November 16th, 2026/);
        assert.match(initialTexts[3], /15 de Noviembre de 2026/);
        assert.notEqual(initialTexts[0], initialTexts[3], "expected en and es formats for the same date to differ");

        const firstPicker = pickers.first();
        const firstTrigger = triggers.first();
        const beforeText = initialTexts[0];
        await firstTrigger.click();
        await page.waitForFunction(
          () => document.querySelector(".story-body .date-picker")?.hasAttribute("data-open"),
          null,
          { timeout: 5000 },
        );
        assert.equal(await firstTrigger.getAttribute("aria-expanded"), "true");
        await firstPicker.locator(".date-picker-content").waitFor({ state: "visible", timeout: 5000 });
        await firstPicker.locator(".calendar-basic").waitFor({ state: "visible", timeout: 5000 });

        const day = firstPicker.getByRole("button", { name: "November 20, 2026", exact: true });
        assert.equal(await day.count(), 1, "expected the November 20, 2026 day button");
        assert.ok(await day.isEnabled(), "expected the November 20 day button to be enabled");
        await day.click();
        await page.waitForFunction(
          () => !document.querySelector(".story-body .date-picker")?.hasAttribute("data-open"),
          null,
          { timeout: 5000 },
        );

        const afterText = (await firstTrigger.innerText()).trim();
        assert.notEqual(afterText, beforeText, "expected trigger text to change after selecting a day");
        assert.match(afterText, /November 20th, 2026/);
        assert.match(afterText, /\b2026\b/);
        assert.equal(await firstTrigger.getAttribute("aria-expanded"), "false");
        assert.equal(
          (await firstPicker.locator(".date-picker-value").innerText()).trim(),
          afterText,
          "expected .date-picker-value (the real value contract; the story has no hidden input) to match the trigger",
        );
        assert.equal(await firstPicker.locator(".date-picker-content").isVisible(), false);

        await triggers.nth(2).click();
        await page.waitForTimeout(300);
        const presets = pickers.nth(2).locator(".date-picker-preset");
        const presetCount = await presets.count();
        assert.ok(presetCount >= 1, "expected preset buttons in the presets example");
        const presetTexts = (await presets.allInnerTexts()).map((t) => t.trim());
        for (const label of ["Today", "Yesterday", "Last 7 days", "Last 30 days", "This month", "Last month"]) {
          assert.ok(presetTexts.includes(label), `expected preset "${label}", got ${JSON.stringify(presetTexts)}`);
        }
        assert.ok(await presets.first().isVisible(), "expected preset buttons to be visible after opening");

        assertNoErrors(errors, "datepicker main flow");
      } finally {
        await loaded.close();
      }
    });

    it("closes on Escape on a fresh load", async () => {
      const loaded = await loadCatalog(browser, { only: "datepicker", viewport: DESKTOP });
      try {
        const { page, errors } = loaded;
        const trigger = page.locator(".story-body .date-picker-trigger").first();
        await trigger.click();
        await page.waitForFunction(
          () => document.querySelector(".story-body .date-picker")?.hasAttribute("data-open"),
          null,
          { timeout: 5000 },
        );
        assert.equal(await trigger.getAttribute("aria-expanded"), "true");

        await page.keyboard.press("Escape");
        await page.waitForFunction(
          () => !document.querySelector(".story-body .date-picker")?.hasAttribute("data-open"),
          null,
          { timeout: 5000 },
        );
        assert.equal(await trigger.getAttribute("aria-expanded"), "false");
        assert.equal(
          await page.locator(".story-body .date-picker-content").first().isVisible(),
          false,
        );
        assertNoErrors(errors, "datepicker Escape");
      } finally {
        await loaded.close();
      }
    });

    it("has no story-body overflow at 390px", async () => {
      const loaded = await loadCatalog(browser, { only: "datepicker", viewport: MOBILE });
      try {
        const { page, errors } = loaded;
        assert.ok(
          (await page.locator(".story-body .date-picker-trigger").count()) >= 3,
          "expected at least 3 date-picker triggers at mobile width",
        );
        assertStoryOverflow(await storyBodyOverflow(page), "datepicker@390");
        assertNoErrors(errors, "datepicker@390");
      } finally {
        await loaded.close();
      }
    });
  });
});
