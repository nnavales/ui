import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import {
  launchBrowser,
  loadCatalog,
  storyBodies,
  storyBodyOverflow,
} from "./helpers/catalog.mjs";

const VIEWPORT = { width: 390, height: 844 };

let browser;
before(async () => {
  browser = await launchBrowser();
});
after(async () => {
  await browser?.close();
});

async function withCatalog(only, fn, viewport = VIEWPORT) {
  const loaded = await loadCatalog(browser, { only, viewport });
  try {
    await fn(loaded);
  } finally {
    await loaded.close();
  }
}

// Favicon 404s under file:// are filtered; anything else in errors fails.
function assertNoErrors(errors, label) {
  const real = errors.filter((e) => !/favicon/i.test(e));
  assert.deepEqual(real, [], `${label}: page/console errors: ${real.join("; ")}`);
}

async function assertHealthy({ page, errors }, label) {
  const stories = await page.locator(".story").count();
  assert.ok(stories >= 1, `${label}: expected at least one .story, got ${stories}`);
  assert.ok((await storyBodies(page).count()) >= 1, `${label}: expected at least one .story-body`);
  assertNoErrors(errors, label);
  const overflow = await storyBodyOverflow(page);
  assert.ok(
    overflow.every((v) => v <= 1),
    `${label}: story-body overflow > 1px: ${overflow.join(", ")}`,
  );
}

const approx = (actual, expected, label) =>
  assert.ok(Math.abs(actual - expected) < 0.6, `${label}: expected ~${expected}px, got ${actual}px`);

const bodyText = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll(".story-body")].map((el) => el.textContent ?? "").join("\n"),
  );

describe("foundations catalog entries", () => {
  it("Button renders with size heights, variants, disabled and square icon buttons", async () => {
    await withCatalog("button", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Button");
      const body = storyBodies(page);

      const heights = await page.evaluate(() => {
        const measure = (cls) => {
          const el = document.createElement("button");
          el.className = cls;
          el.textContent = "Probe";
          document.body.append(el);
          const h = el.getBoundingClientRect().height;
          el.remove();
          return h;
        };
        return { sm: measure("btn btn-sm"), base: measure("btn"), lg: measure("btn btn-lg") };
      });
      approx(heights.sm, 24, "btn-sm height");
      approx(heights.base, 28, "btn height");
      approx(heights.lg, 34, "btn-lg height");

      for (const cls of ["btn-ghost", "btn-action", "btn-destructive", "btn-link"]) {
        assert.ok((await body.locator(`.${cls}`).count()) >= 1, `Button: .${cls} missing`);
      }

      const disabled = await page.evaluate(() =>
        [...document.querySelectorAll(".story-body button.btn")].some((el) => el.disabled),
      );
      assert.ok(disabled, "Button: expected a disabled button in the story");

      const icons = await page.evaluate(() =>
        [...document.querySelectorAll(".story-body .btn-icon")].map((el) => {
          const r = el.getBoundingClientRect();
          return { width: r.width, height: r.height };
        }),
      );
      assert.ok(icons.length >= 1, "Button: expected .btn-icon in the story");
      for (const box of icons) {
        assert.ok(
          Math.abs(box.width - box.height) <= 1,
          `Button: .btn-icon not square (${box.width}x${box.height})`,
        );
      }
    });
  });

  it("Label renders with a for/wrapping association", async () => {
    await withCatalog("label", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Label");
      const result = await page.evaluate(() => {
        const labels = [...document.querySelectorAll(".story-body label.label")];
        return {
          count: labels.length,
          hasFor: labels.some((el) => el.htmlFor && document.getElementById(el.htmlFor)),
          hasWrapping: labels.some((el) => el.querySelector("input, select, textarea")),
        };
      });
      assert.ok(result.count >= 1, "Label: expected label.label elements");
      assert.ok(result.hasFor || result.hasWrapping, "Label: no for/id or wrapping association");
    });
  });

  it("Stack renders as a column flex layout with gap", async () => {
    await withCatalog("stack", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Stack");
      const stack = await page.evaluate(() => {
        const el = document.querySelector(".story-body .stack");
        if (!el) return null;
        const cs = getComputedStyle(el);
        return { flexDirection: cs.flexDirection, rowGap: parseFloat(cs.rowGap || cs.gap) };
      });
      assert.ok(stack, "Stack: .stack missing");
      assert.equal(stack.flexDirection, "column");
      assert.ok(stack.rowGap > 0, `Stack: gap should be > 0, got ${stack.rowGap}`);
    });
  });

  it("Center renders centered via grid", async () => {
    await withCatalog("center", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Center");
      const display = await page.evaluate(() => {
        const el = document.querySelector(".story-body .center");
        return el ? getComputedStyle(el).display : null;
      });
      assert.equal(display, "grid", "Center: .center should use display:grid");
    });
  });

  it("Grid renders with intrinsic tracks honoring --grid-min", async () => {
    await withCatalog("grid", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Grid");
      // Same probe logic as ports/web/check.mjs. Note: check.mjs expects
      // .grid-cards at 768px to give 3 tracks (counts [1,2,3,4,4]), not 2.
      const tracks = await page.evaluate(() => {
        const renderedTracks = (className, width, customProperties = {}) => {
          const el = document.createElement("div");
          el.className = className;
          el.style.position = "absolute";
          el.style.visibility = "hidden";
          el.style.width = `${width}px`;
          for (const [name, value] of Object.entries(customProperties)) el.style.setProperty(name, value);
          for (let i = 0; i < 8; i += 1) el.append(document.createElement("div"));
          document.body.append(el);
          const count = getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length;
          el.remove();
          return count;
        };
        return {
          grid496min240: renderedTracks("grid", 496, { "--grid-min": "240px" }),
          grid496min320: renderedTracks("grid", 496, { "--grid-min": "320px" }),
          grid320min240: renderedTracks("grid", 320, { "--grid-min": "240px" }),
          cards496: renderedTracks("grid-cards", 496),
          cards768: renderedTracks("grid-cards", 768),
        };
      });
      assert.equal(tracks.grid496min240, 2, "Grid: 496px with --grid-min 240px should give 2 tracks");
      assert.equal(tracks.grid496min320, 1, "Grid: 496px with --grid-min 320px should give 1 track");
      assert.equal(tracks.grid320min240, 1, "Grid: 320px wide should give 1 track");
      assert.equal(tracks.cards496, 2, "Grid: .grid-cards at 496px should give 2 tracks");
      assert.equal(tracks.cards768, 3, "Grid: .grid-cards at 768px should give 3 tracks (per check.mjs)");
    });
  });

  it("Sizes renders sm/md/lg button examples", async () => {
    await withCatalog("sizes", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Sizes");
      const body = storyBodies(page);
      assert.ok((await body.locator(".btn-sm").count()) >= 1, "Sizes: .btn-sm missing");
      assert.ok((await body.locator(".btn-lg").count()) >= 1, "Sizes: .btn-lg missing");
      assert.ok((await body.locator(".btn").count()) >= 1, "Sizes: default .btn missing");
      const text = await bodyText(page);
      for (const label of ["Small", "Default", "Large"]) {
        assert.ok(text.includes(label), `Sizes: "${label}" example missing`);
      }
    });
  });

  it("Density renders and the #density-toggle button changes the default button height", async () => {
    await withCatalog("density", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Density");
    });
    // Interaction needs the visible sidebar, so load wide (390px hides it).
    await withCatalog(
      "density",
      async ({ page, errors }) => {
        await assertHealthy({ page, errors }, "Density (wide)");
        const height = () =>
          page.evaluate(() => {
            const el = document.querySelector(".story-body .btn");
            return el ? el.getBoundingClientRect().height : null;
          });
        approx(await height(), 28, "Density: default button height before toggle");
        await page.locator("#density-toggle").click();
        await page.waitForTimeout(50);
        approx(await height(), 21, "Density: compact (md) button height after toggle");
        await page.locator("#density-toggle").click();
        await page.waitForTimeout(50);
        approx(await height(), 28, "Density: button height restored after second toggle");
      },
      { width: 1280, height: 800 },
    );
  });

  it("Sizing documents shared control heights without coarse-pointer sizing", async () => {
    await withCatalog("sizing", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Sizing");
      const text = await bodyText(page);
      assert.ok(!text.includes("pointer: coarse"), 'Sizing: text must not contain "pointer: coarse"');
      assert.ok(text.includes("--control-height-lg"), "Sizing: --control-height-lg missing");
      assert.ok(text.includes("8.5"), "Sizing: 8.5 multiplier for --control-height-lg missing");
    });
  });

  it("Responsive renders exactly four sized preview iframes", async () => {
    await withCatalog("responsive", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Responsive");
      const titles = await page.evaluate(() =>
        [...document.querySelectorAll(".story-body iframe")].map((el) => el.title),
      );
      assert.equal(titles.length, 4, `Responsive: expected 4 iframes, got ${titles.length}`);
      for (const width of [390, 768, 1024, 1440]) {
        assert.ok(
          titles.some((t) => t.includes(String(width))),
          `Responsive: no iframe title containing ${width} (titles: ${titles.join(" | ")})`,
        );
      }
    });
  });

  it("Container caps inline size at 1024px and shrinks to a narrow parent", async () => {
    await withCatalog("container", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Container");
      const probe = await page.evaluate(() => {
        const measure = (parentWidth) => {
          const parent = document.createElement("div");
          parent.style.position = "absolute";
          parent.style.visibility = "hidden";
          parent.style.width = `${parentWidth}px`;
          const el = document.createElement("div");
          el.className = "container";
          el.textContent = "probe";
          parent.append(el);
          document.body.append(parent);
          const cs = getComputedStyle(el);
          const result = { maxInlineSize: cs.maxInlineSize, width: el.getBoundingClientRect().width };
          parent.remove();
          return result;
        };
        return { wide: measure(1400), narrow: measure(240) };
      });
      assert.equal(probe.wide.maxInlineSize, "1024px", "Container: max-inline-size should resolve to 1024px");
      approx(probe.wide.width, 1024, "Container: width inside a 1400px parent");
      approx(probe.narrow.width, 240, "Container: width inside a 240px parent");
    });
  });

  it("Cluster renders as a wrapping flex row", async () => {
    await withCatalog("cluster", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Cluster");
      const cluster = await page.evaluate(() => {
        const el = document.querySelector(".story-body .cluster");
        if (!el) return null;
        const cs = getComputedStyle(el);
        return { display: cs.display, flexWrap: cs.flexWrap };
      });
      assert.ok(cluster, "Cluster: .cluster missing");
      assert.equal(cluster.display, "flex");
      assert.equal(cluster.flexWrap, "wrap");
    });
  });

  it("Item renders .item elements", async () => {
    await withCatalog("item", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Item");
      assert.ok((await storyBodies(page).locator(".item").count()) >= 1, "Item: .item missing");
    });
  });

  it("Spacer renders and flex-grows in a probe row", async () => {
    await withCatalog("spacer", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Spacer");
      assert.ok((await storyBodies(page).locator(".spacer").count()) >= 1, "Spacer: .spacer missing in story");
      const probe = await page.evaluate(() => {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;width:300px;position:absolute;visibility:hidden";
        const start = document.createElement("span");
        start.textContent = "Start";
        const spacer = document.createElement("span");
        spacer.className = "spacer";
        const end = document.createElement("span");
        end.textContent = "End";
        row.append(start, spacer, end);
        document.body.append(row);
        const result = {
          spacerWidth: spacer.getBoundingClientRect().width,
          gapBetween: end.getBoundingClientRect().left - start.getBoundingClientRect().right,
        };
        row.remove();
        return result;
      });
      assert.ok(probe.spacerWidth > 0, `Spacer: probe spacer width should be > 0, got ${probe.spacerWidth}`);
      assert.ok(probe.gapBetween > 0, "Spacer: probe should push siblings apart");
    });
  });

  it("Separator renders hr / role=separator markup", async () => {
    await withCatalog("separator", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Separator");
      const result = await page.evaluate(() => ({
        separators: document.querySelectorAll(".story-body .separator").length,
        hrs: document.querySelectorAll(".story-body hr.separator").length,
        roles: document.querySelectorAll('.story-body [role="separator"]').length,
      }));
      assert.ok(result.separators >= 1, "Separator: .separator missing");
      assert.ok(result.hrs >= 1 || result.roles >= 1, "Separator: expected hr.separator or role=separator");
    });
  });

  it("Field renders descriptions and an associated/wrapped control", async () => {
    await withCatalog("field", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Field");
      const result = await page.evaluate(() => {
        const descriptions = [...document.querySelectorAll(".story-body .field-description")];
        const labels = [...document.querySelectorAll(".story-body label")];
        return {
          fields: document.querySelectorAll(".story-body .field").length,
          descriptions: descriptions.filter((el) => (el.textContent ?? "").trim().length > 0).length,
          hasFor: labels.some((el) => el.htmlFor && document.getElementById(el.htmlFor)),
          hasWrapping: labels.some((el) => el.querySelector("input, select, textarea")),
        };
      });
      assert.ok(result.fields >= 1, "Field: .field missing");
      assert.ok(result.descriptions >= 1, "Field: expected a non-empty .field-description");
      assert.ok(result.hasFor || result.hasWrapping, "Field: no label with for/id or wrapping a control");
    });
  });

  it("Kbd renders kbd elements", async () => {
    await withCatalog("kbd", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Kbd");
      assert.ok((await storyBodies(page).locator("kbd").count()) >= 1, "Kbd: <kbd> missing");
    });
  });

  it("Empty renders .empty with a title", async () => {
    await withCatalog("empty", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Empty");
      const title = await page.evaluate(() => {
        const el = document.querySelector(".story-body .empty .empty-title");
        return el ? (el.textContent ?? "").trim() : "";
      });
      assert.ok(title.length > 0, "Empty: .empty-title text should be non-empty");
    });
  });

  it("Breadcrumb renders a labelled nav with links and a current item", async () => {
    await withCatalog("breadcrumb", async ({ page, errors }) => {
      await assertHealthy({ page, errors }, "Breadcrumb");
      const result = await page.evaluate(() => {
        const navs = [...document.querySelectorAll(".story-body nav")];
        return {
          labelled: navs.some((el) => /breadcrumb/i.test(el.getAttribute("aria-label") ?? "")),
          links: document.querySelectorAll(".story-body .breadcrumb-link").length,
          current: document.querySelectorAll('.story-body [aria-current="page"]').length,
        };
      });
      assert.ok(result.labelled, "Breadcrumb: nav aria-label should contain \"breadcrumb\"");
      assert.ok(result.links >= 1, "Breadcrumb: expected breadcrumb links");
      assert.ok(result.current >= 1, "Breadcrumb: expected aria-current=page on the current item");
    });
  });
});
