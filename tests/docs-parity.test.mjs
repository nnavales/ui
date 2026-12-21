import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, launchBrowser } from "./helpers/docs-demo.mjs";

const slugify = (value) =>
  value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const api = JSON.parse(readFileSync(resolve(ROOT, "apps/docs/src/api.json"), "utf8"));
const nativeSpecs = JSON.parse(readFileSync(resolve(ROOT, "apps/docs/src/api-native.json"), "utf8"));
const COMPONENTS = Object.keys(api.components);

describe("docs: 61x3 framework parity audit", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(async () => {
    await browser.close();
  });

  it("renders all 61 component pages across Vanilla, React, and Svelte with full matrix parity", async () => {
    assert.equal(COMPONENTS.length, 61, `expected 61 components, got ${COMPONENTS.length}`);
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });

    const base = `file://${resolve(ROOT, "apps/docs/dist/index.html")}`;
    try {
      for (const fw of ["vanilla", "react", "svelte"]) {
        for (const name of COMPONENTS) {
          const slug = slugify(name);
          const expectedCount = nativeSpecs.matrix[name]?.length ?? 0;
          assert.ok(expectedCount > 0, `${name}: expected matrix cases > 0`);

          const url = fw === "vanilla" ? `${base}?page=${slug}` : `${base}?page=${slug}&fw=${fw}`;
          await page.goto(url, { waitUntil: "domcontentloaded" });
          await page.waitForFunction(
            (expectedFw) => {
              const ov = document.querySelector("#generic-overview");
              const ex = document.querySelector("#generic-example-preview");
              return (
                ov?.getAttribute("data-fw-mounted") === expectedFw &&
                ex?.getAttribute("data-fw-mounted") === expectedFw
              );
            },
            fw,
            { timeout: 10000 },
          );

          const result = await page.evaluate(() => {
            const ov = document.querySelector("#generic-overview");
            const ex = document.querySelector("#generic-example-preview");
            const apiSection = document.querySelector("section:has(#api)");
            const picker = document.querySelector('select[aria-label="Select example"]');
            return {
              h1: document.querySelector(".page-layout-main h1")?.textContent?.trim() ?? "",
              ovError: ov?.getAttribute("data-fw-error"),
              exError: ex?.getAttribute("data-fw-error"),
              ovCount: ov?.querySelectorAll("[data-matrix-case]").length ?? 0,
              ovCaseCount: Number(ov?.getAttribute("data-case-count") || "0"),
              exCount: ex?.querySelectorAll("[data-matrix-case]").length || (ex?.querySelector(".preview, .preview-stage") ? 1 : 0),
              exPickerOptions: picker ? picker.querySelectorAll("option").length : 0,
              ovCodeCount: ov?.querySelectorAll(".preview-code code").length ?? 0,
              ovDetailCount: document.querySelectorAll("#overview .detail").length,
              exCodeCount: ex?.querySelectorAll(".preview-code code").length ?? 0,
              apiText: apiSection?.textContent ?? "",
            };
          });

          assert.equal(result.h1, name, `${name} (${fw}): h1 mismatch`);
          assert.equal(result.ovError, null, `${name} (${fw}): overview error ${result.ovError}`);
          assert.equal(result.exError, null, `${name} (${fw}): examples error ${result.exError}`);
          assert.ok(result.ovCount >= 1 || result.ovCaseCount >= 1, `${name} (${fw}): overview case count`);
          assert.equal(result.exCount, 1, `${name} (${fw}): examples show one case at a time`);
          assert.ok(result.exPickerOptions >= 1, `${name} (${fw}): example picker missing`);
          assert.equal(result.ovCodeCount, 0, `${name} (${fw}): overview should have no code blocks`);
          assert.equal(result.ovDetailCount, 0, `${name} (${fw}): overview should have no explanation`);
          assert.ok(result.exCodeCount >= 1, `${name} (${fw}): examples code count`);
          assert.ok(result.apiText.length > 0, `${name} (${fw}): API section missing`);

          if (fw === "vanilla") {
            assert.match(result.apiText, /Generated from the vanilla core sources/, `${name} (${fw}): wrong API subtitle`);
          } else if (fw === "react") {
            assert.match(result.apiText, /React port types|React usage with library classes/, `${name} (${fw}): wrong API subtitle`);
          } else {
            assert.match(result.apiText, /Svelte port types|Svelte usage with library classes/, `${name} (${fw}): wrong API subtitle`);
          }
        }
      }
      assert.deepEqual(
        errors.filter((e) => !e.includes("favicon")),
        [],
        `Unexpected browser errors: ${errors.join("\n")}`,
      );
    } finally {
      await context.close();
    }
  });
});
