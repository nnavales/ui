import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, loadCatalog, storyBodyOverflow } from "./helpers/catalog.mjs";

const MOBILE = { width: 390, height: 844 };

let browser;
before(async () => {
  browser = await launchBrowser();
});
after(async () => {
  await browser?.close();
});

async function withOnly(slug, fn) {
  const cat = await loadCatalog(browser, { only: slug, viewport: MOBILE });
  try {
    return await fn(cat);
  } finally {
    await cat.close();
  }
}

// Initial-render contract shared by every story: a story exists, no page
// errors, no story-body horizontal overflow at 390px, and the component
// root is present inside the story body (catalog chrome is excluded).
async function assertCleanRender(page, errors, selector) {
  assert.ok((await page.locator(".story").count()) >= 1, "expected at least one .story");
  assert.deepEqual(errors, [], `page errors: ${errors.join("; ")}`);
  const overflow = await storyBodyOverflow(page);
  assert.ok(overflow.length >= 1, "expected at least one .story-body");
  for (const value of overflow) {
    assert.ok(value <= 1, `story-body horizontal overflow ${value}px exceeds 1px`);
  }
  if (selector) {
    assert.ok(
      (await page.locator(`.story-body ${selector}`).count()) >= 1,
      `expected ${selector} inside .story-body`,
    );
  }
}

const story = (page) => page.locator(".story-body").first();

describe("Select", () => {
  it("renders, opens, selects an item, and closes on Escape", async () => {
    await withOnly("select", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".select");
      const body = story(page);
      assert.ok((await body.locator(".select").count()) >= 8);
      assert.ok((await body.locator(".select[disabled]").count()) >= 1, "disabled example");
      assert.ok((await body.locator('.select[aria-invalid="true"]').count()) >= 1, "invalid example");

      const select = body.locator(".select").first();
      const trigger = select.locator(".select-trigger");
      assert.equal(await trigger.getAttribute("role"), "combobox");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.match(await select.locator(".select-value").innerText(), /Select a fruit/);

      await trigger.click();
      await select.locator(".select-content").waitFor({ state: "visible" });
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.equal(await select.evaluate((el) => el.hasAttribute("data-open")), true);

      const banana = select.locator('.select-item[data-value="banana"]');
      await banana.click();
      assert.match(await select.locator(".select-value").innerText(), /Banana/);
      assert.equal(await banana.getAttribute("aria-selected"), "true");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");

      await trigger.click();
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      await page.keyboard.press("Escape");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.equal(await select.locator(".select-content").isVisible(), false);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Modal", () => {
  it("opens via trigger and closes via Close button and Escape", async () => {
    await withOnly("modal", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".modal");
      const body = story(page);
      const modal = body.locator(".modal").first();
      const trigger = body.locator(".modal-open").first();
      assert.equal(await modal.getAttribute("role"), "dialog");
      assert.equal(await modal.getAttribute("aria-modal"), "true");
      // At init the host is hidden; the modal root itself reports
      // isVisible()=false even when open (its child panel is fixed
      // positioned), so assert hidden/data-open and panel visibility.
      assert.equal(await modal.evaluate((el) => el.hasAttribute("hidden")), true);
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");

      await trigger.click();
      assert.equal(await modal.evaluate((el) => el.hasAttribute("hidden")), false);
      assert.ok((await modal.getAttribute("data-open")) !== null);
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.equal(await body.locator(".modal-close").first().isVisible(), true);
      assert.equal(
        await modal.evaluate((el) => {
          const rect = el.firstElementChild.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        }),
        true,
      );

      await body.locator(".modal-close").first().click();
      assert.equal(await modal.evaluate((el) => el.hasAttribute("hidden")), true);

      await trigger.click();
      assert.equal(await modal.evaluate((el) => el.hasAttribute("hidden")), false);
      await page.keyboard.press("Escape");
      assert.equal(await modal.evaluate((el) => el.hasAttribute("hidden")), true);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Popover", () => {
  it("toggles aria-expanded and panel visibility", async () => {
    await withOnly("popover", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".popover");
      const popover = story(page).locator(".popover").first();
      const trigger = popover.locator("button").first();
      const panel = popover.locator(".popover-content");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.equal(await panel.isVisible(), false);

      await trigger.click();
      await panel.waitFor({ state: "visible" });
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");

      await trigger.click();
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.equal(await panel.isVisible(), false);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Calendar", () => {
  it("renders days and navigates months", async () => {
    await withOnly("calendar", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".calendar");
      const cal = story(page).locator(".calendar-basic").first();
      const month = () => cal.locator(".calendar-caption-month .select-value").innerText();
      const year = () => cal.locator(".calendar-caption-year .select-value").innerText();
      assert.match((await month()).trim(), /November/);
      assert.match((await year()).trim(), /2026/);

      const days = cal.locator("button.calendar-day");
      assert.ok((await days.count()) >= 28, "expected a month grid of day buttons");
      const nov15 = cal.locator('button.calendar-day[aria-label="November 15, 2026"]');
      assert.equal(await nov15.count(), 1);
      assert.equal(await nov15.getAttribute("aria-pressed"), "true");

      await cal.locator('button[aria-label="Next month"]').click();
      assert.match((await month()).trim(), /December/);
      assert.match((await year()).trim(), /2026/);

      await cal.locator('button[aria-label="Previous month"]').click();
      assert.match((await month()).trim(), /November/);

      const nov20 = cal.locator('button.calendar-day[aria-label="November 20, 2026"]');
      await nov20.click();
      assert.equal(await nov20.getAttribute("aria-pressed"), "true");
      assert.notEqual(await nov15.getAttribute("aria-pressed"), "true");
      // Selection must stay in sync with the host value contract.
      assert.equal(await cal.getAttribute("data-value"), "2026-11-20");
      assert.deepEqual(errors, []);
    });
  });
});

describe("Card", () => {
  it("renders header, content, footer and media slots", async () => {
    await withOnly("card", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".card");
      const body = story(page);
      const cards = body.locator(".card");
      assert.equal(await cards.count(), 3);

      const first = cards.first();
      assert.match(await first.locator(".card-header").innerText(), /Card title/);
      assert.match(await first.locator(".card-content").innerText(), /Card body content/);
      assert.match(await first.locator(".card-footer").innerText(), /Action/);

      const imageCard = cards.nth(1);
      assert.equal(await imageCard.locator(".card-image").getAttribute("alt"), "Abstract cover");
      assert.ok(await body.locator(".card.card-cover").count() >= 1);
      assert.deepEqual(errors, []);
    });
  });
});

describe("ScrollArea", () => {
  it("scrolls vertically and horizontally inside its own box", async () => {
    await withOnly("scrollarea", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".scroll-area");
      const boxes = story(page).locator(".scroll-area");
      assert.equal(await boxes.count(), 2);
      for (let i = 0; i < 2; i += 1) {
        const box = boxes.nth(i);
        assert.equal(await box.getAttribute("role"), "region");
        assert.equal(await box.evaluate((el) => el.tabIndex), 0);
        assert.ok((await box.getAttribute("aria-label") || "").length > 0);
      }

      const vertical = boxes.first();
      const vMetrics = await vertical.evaluate((el) => ({
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        overflowY: getComputedStyle(el).overflowY,
      }));
      assert.ok(vMetrics.scrollHeight > vMetrics.clientHeight, JSON.stringify(vMetrics));
      assert.equal(vMetrics.overflowY, "auto");
      await vertical.evaluate((el) => { el.scrollTop = 100; });
      assert.ok((await vertical.evaluate((el) => el.scrollTop)) > 0);

      const horizontal = boxes.nth(1);
      assert.equal(await horizontal.getAttribute("aria-orientation"), "horizontal");
      const hMetrics = await horizontal.evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        overflowX: getComputedStyle(el).overflowX,
      }));
      assert.ok(hMetrics.scrollWidth > hMetrics.clientWidth, JSON.stringify(hMetrics));
      assert.equal(hMetrics.overflowX, "auto");
      await horizontal.evaluate((el) => { el.scrollLeft = 200; });
      assert.ok((await horizontal.evaluate((el) => el.scrollLeft)) > 0);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Input", () => {
  it("accepts typing and exposes disabled/invalid states", async () => {
    await withOnly("input", async ({ page, errors }) => {
      await assertCleanRender(page, errors, "input.input");
      const body = story(page);
      const inputs = body.locator("input.input");
      assert.ok((await inputs.count()) >= 5);

      const first = inputs.first();
      assert.equal(await first.getAttribute("placeholder"), "Enter value");
      await first.fill("hello catalog");
      assert.equal(await first.inputValue(), "hello catalog");

      const disabled = body.locator("input.input[disabled]");
      assert.equal(await disabled.count(), 1);
      assert.equal(await disabled.first().isDisabled(), true);

      const invalid = body.locator('input.input[aria-invalid="true"]');
      assert.equal(await invalid.count(), 1);
      assert.equal(await invalid.first().inputValue(), "bad");
      assert.deepEqual(errors, []);
    });
  });
});

describe("Checkbox", () => {
  it("toggles checked by clicking its label/control", async () => {
    await withOnly("checkbox", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".checkbox");
      const body = story(page);
      const boxes = body.locator("input.checkbox");
      assert.equal(await boxes.count(), 3);
      assert.equal(await boxes.nth(0).isChecked(), false);
      assert.equal(await boxes.nth(1).isChecked(), true);
      assert.equal(await boxes.nth(2).isDisabled(), true);

      const firstLabel = body.locator("label.label:has(input.checkbox)").first();
      await firstLabel.click();
      assert.equal(await boxes.nth(0).isChecked(), true);
      await firstLabel.click();
      assert.equal(await boxes.nth(0).isChecked(), false);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Radio", () => {
  it("moves checked state within a group by clicking", async () => {
    await withOnly("radio", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".radio");
      const body = story(page);
      const radios = body.locator("input.radio");
      assert.ok((await radios.count()) >= 6);

      const group = body.locator('input.radio[name="group-demo"]');
      assert.equal(await group.nth(0).isChecked(), true);
      assert.equal(await group.nth(1).isChecked(), false);

      const labelB = body.locator("label.label:has(input.radio[name='group-demo'])").nth(1);
      await labelB.click();
      assert.equal(await group.nth(1).isChecked(), true);
      assert.equal(await group.nth(0).isChecked(), false);

      assert.equal(await body.locator("input.radio[disabled]").first().isDisabled(), true);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Switch", () => {
  it("toggles native checked state with role=switch", async () => {
    await withOnly("switch", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".switch");
      const body = story(page);
      const switches = body.locator("input.switch");
      assert.equal(await switches.count(), 3);
      assert.equal(await switches.first().getAttribute("role"), "switch");
      assert.equal(await switches.nth(0).isChecked(), false);
      assert.equal(await switches.nth(1).isChecked(), true);
      assert.equal(await switches.nth(2).isDisabled(), true);

      const firstLabel = body.locator("label.label:has(input.switch)").first();
      await firstLabel.click();
      assert.equal(await switches.nth(0).isChecked(), true);
      await firstLabel.click();
      assert.equal(await switches.nth(0).isChecked(), false);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Slider", () => {
  it("exposes slider thumbs that respond to keyboard", async () => {
    await withOnly("slider", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".slider");
      const body = story(page);
      await page
        .locator('.story-body [role="slider"]')
        .first()
        .waitFor({ state: "attached", timeout: 10000 });

      const thumbs = body.locator('[role="slider"]');
      assert.ok((await thumbs.count()) >= 6);

      const single = body.locator('#slider-single [role="slider"]');
      assert.equal(await single.getAttribute("aria-valuemin"), "0");
      assert.equal(await single.getAttribute("aria-valuemax"), "100");
      assert.equal(await single.getAttribute("aria-valuenow"), "35");

      await single.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await single.getAttribute("aria-valuenow"), "36");
      await page.keyboard.press("End");
      assert.equal(await single.getAttribute("aria-valuenow"), "100");
      await page.keyboard.press("Home");
      assert.equal(await single.getAttribute("aria-valuenow"), "0");

      const disabledThumb = body.locator('#slider-disabled [role="slider"]');
      assert.equal(await disabledThumb.getAttribute("aria-disabled"), "true");
      assert.equal(await disabledThumb.getAttribute("aria-valuenow"), "40");
      await disabledThumb.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await disabledThumb.getAttribute("aria-valuenow"), "40");
      assert.deepEqual(errors, []);
    });
  });
});

describe("Textarea", () => {
  it("accepts typing and renders the resize grip", async () => {
    await withOnly("textarea", async ({ page, errors }) => {
      await assertCleanRender(page, errors, "textarea.textarea");
      const body = story(page);
      const areas = body.locator("textarea.textarea");
      assert.equal(await areas.count(), 4);

      const grips = body.locator(".textarea-wrapper .textarea-grip");
      assert.ok((await grips.count()) >= 4);
      assert.equal(await grips.first().getAttribute("aria-hidden"), "true");

      await areas.first().fill("hello textarea");
      assert.equal(await areas.first().inputValue(), "hello textarea");
      assert.equal(await body.locator("textarea.textarea[disabled]").first().isDisabled(), true);
      assert.equal(
        await body.locator('textarea.textarea[aria-invalid="true"]').count(),
        1,
      );
      assert.deepEqual(errors, []);
    });
  });
});

describe("Progress", () => {
  it("renders native progress values and updates via its controls", async () => {
    await withOnly("progress", async ({ page, errors }) => {
      await assertCleanRender(page, errors, "progress.progress");
      const body = story(page);
      const bars = body.locator("progress.progress");
      assert.equal(await bars.count(), 5);

      // Markup is a native <progress>: no explicit role="progressbar" or
      // aria-valuenow attribute is rendered (implicit role only), so the
      // stable contract is value/max within range plus a matching percent
      // label in .progress-value.
      const data = await bars.evaluateAll((els) =>
        els.map((el) => ({ role: el.getAttribute("role"), value: el.value, max: el.max })),
      );
      for (const bar of data) {
        assert.ok(bar.value >= 0 && bar.value <= bar.max, JSON.stringify(bar));
      }
      assert.deepEqual(data.map((b) => b.value), [45, 0, 100, 3, 25]);

      const labels = await body.locator(".progress-value").evaluateAll((els) =>
        els.map((el) => el.textContent.trim()),
      );
      assert.deepEqual(labels, ["45%", "0%", "100%", "75%", "25%"]);

      await body.locator("button", { hasText: "Set 50" }).click();
      const dataAfter = await bars.evaluateAll((els) => els.map((el) => el.value));
      assert.equal(dataAfter[4], 50);
      const labelsAfter = await body.locator(".progress-value").evaluateAll((els) =>
        els.map((el) => el.textContent.trim()),
      );
      assert.equal(labelsAfter[4], "50%");
      assert.deepEqual(errors, []);
    });
  });
});

describe("ToggleGroup", () => {
  it("moves aria-pressed to the clicked item", async () => {
    await withOnly("togglegroup", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".toggle-group");
      const body = story(page);
      assert.ok((await body.locator(".toggle-group").count()) >= 2);
      const group = body.locator(".toggle-group").first();
      const item = (value) => group.locator(`.toggle-group-item[data-value="${value}"]`);

      assert.equal(await item("center").getAttribute("aria-pressed"), "true");
      assert.equal(await item("left").getAttribute("aria-pressed"), "false");

      await item("left").click();
      assert.equal(await item("left").getAttribute("aria-pressed"), "true");
      assert.equal(await item("center").getAttribute("aria-pressed"), "false");
      assert.match(await body.locator("p.caption", { hasText: "Selected:" }).first().innerText(), /Selected:\s*left/);
      assert.deepEqual(errors, []);
    });
  });
});

describe("NativeSelect", () => {
  it("changes value via selectOption and exposes disabled/invalid", async () => {
    await withOnly("nativeselect", async ({ page, errors }) => {
      await assertCleanRender(page, errors, "select.native-select");
      const body = story(page);
      const selects = body.locator("select.native-select");
      assert.equal(await selects.count(), 3);

      const first = selects.first();
      await first.selectOption({ label: "Vanilla JS" });
      assert.equal(await first.inputValue(), "Vanilla JS");
      assert.equal(await selects.nth(1).getAttribute("aria-invalid"), "true");
      assert.equal(await selects.nth(2).isDisabled(), true);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Badge", () => {
  it("renders labelled badges including an anchor badge", async () => {
    await withOnly("badge", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".badge");
      const body = story(page);
      const badges = body.locator(".badge");
      assert.ok((await badges.count()) >= 6);
      const texts = await badges.evaluateAll((els) => els.map((el) => el.textContent.trim()));
      for (const expected of ["Badge", "Custom", "Verified", "Next", "Hoverable badge"]) {
        assert.ok(texts.includes(expected), `missing badge text ${expected}: ${texts.join(", ")}`);
      }
      const anchor = body.locator("a.badge", { hasText: "Hoverable badge" });
      assert.equal(await anchor.getAttribute("href"), "#");
      assert.ok((await body.locator(".badge svg").count()) >= 1, "icon badge has an svg");
      assert.deepEqual(errors, []);
    });
  });
});

describe("Avatar", () => {
  it("renders initials, an image avatar, status dot and group overflow", async () => {
    await withOnly("avatar", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".avatar");
      const body = story(page);
      const avatars = body.locator(".avatar");
      assert.ok((await avatars.count()) >= 9);

      const texts = await avatars.evaluateAll((els) => els.map((el) => el.textContent.trim()));
      assert.ok(texts.includes("JD"));
      assert.ok(texts.includes("MK"));

      const image = body.locator(".avatar img");
      assert.equal(await image.count(), 1);
      assert.equal(await image.getAttribute("alt"), "Avatar");
      assert.ok((await body.locator(".avatar-status").count()) >= 1);
      assert.equal(await body.locator(".avatar-group").count(), 1);
      assert.equal((await body.locator(".avatar-more").innerText()).trim(), "+5");
      assert.deepEqual(errors, []);
    });
  });
});

describe("MetricCard", () => {
  it("renders values, accent, error and empty states", async () => {
    await withOnly("metriccard", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".metric-card");
      const body = story(page);
      const cards = body.locator(".metric-card");
      assert.equal(await cards.count(), 5);

      const first = cards.first();
      assert.match(await first.locator(".metric-card-title").innerText(), /total revenue/i);
      assert.match(await first.locator(".metric-card-value").innerText(), /\$24,580/);

      assert.ok((await body.locator(".metric-card-accent").count()) >= 1);
      assert.match(await body.locator(".metric-card-error").first().innerText(), /Could not load data/);
      const values = await cards.locator(".metric-card-value").evaluateAll((els) =>
        els.map((el) => el.textContent.trim()),
      );
      assert.ok(values.includes("—"), `expected an empty-state value, got ${values.join(", ")}`);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Skeleton", () => {
  it("renders visible placeholder blocks", async () => {
    await withOnly("skeleton", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".skeleton");
      const blocks = story(page).locator(".skeleton");
      assert.ok((await blocks.count()) >= 5);
      const box = await blocks.first().boundingBox();
      assert.ok(box && box.width > 0 && box.height > 0, JSON.stringify(box));
      assert.equal(await blocks.first().isVisible(), true);
      assert.deepEqual(errors, []);
    });
  });
});

describe("Spinner", () => {
  it("renders status spinners", async () => {
    await withOnly("spinner", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".spinner");
      const spinners = story(page).locator(".spinner");
      assert.equal(await spinners.count(), 2);
      // Spinner is a CSS ring on a span (no svg child is rendered).
      for (let i = 0; i < 2; i += 1) {
        assert.equal(await spinners.nth(i).getAttribute("role"), "status");
        assert.equal(await spinners.nth(i).isVisible(), true);
      }
      assert.deepEqual(errors, []);
    });
  });
});

describe("Attachment", () => {
  it("renders filename, description, states and an aria-labelled dismiss button", async () => {
    await withOnly("attachment", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".attachment");
      const body = story(page);
      const items = body.locator(".attachment");
      assert.equal(await items.count(), 4);

      for (let i = 0; i < 4; i += 1) {
        assert.match(await items.nth(i).locator(".attachment-title").innerText(), /report\.pdf/);
        assert.equal(
          await items.nth(i).locator('button[aria-label="Dismiss"]').count(),
          1,
        );
      }
      assert.match(await items.first().locator(".attachment-description").innerText(), /1\.2 MB/);
      assert.ok((await body.locator(".attachment.attachment-done").count()) >= 1);
      assert.ok((await body.locator(".attachment.attachment-uploading").count()) >= 1);
      assert.ok((await body.locator(".attachment.attachment-error").count()) >= 1);
      // The story renders no download/open link; only the dismiss button.
      assert.deepEqual(errors, []);
    });
  });
});

describe("Toast", () => {
  it("shows a role=status toast when its trigger is clicked", async () => {
    await withOnly("toast", async ({ page, errors }) => {
      // Toasts are imperative: no .toast exists until a trigger is clicked.
      await assertCleanRender(page, errors, null);
      const body = story(page);
      const trigger = body.locator("button", { hasText: "Success" }).first();
      assert.ok(await trigger.isVisible());
      assert.equal(await body.locator(".toast").count(), 0);

      await trigger.click();
      const toast = page.locator(".toast").first();
      await toast.waitFor({ state: "visible", timeout: 10000 });
      assert.equal(await toast.getAttribute("role"), "status");
      assert.match(await toast.innerText(), /Changes saved/);
      assert.match(await toast.innerText(), /Your profile has been updated\./);

      const dismiss = toast.locator('button[aria-label="Dismiss"]');
      assert.equal(await dismiss.count(), 1);
      await dismiss.click();
      await page.waitForFunction(
        () => document.querySelectorAll(".toast").length === 0,
        null,
        { timeout: 10000 },
      );
      assert.deepEqual(errors, []);
    });
  });
});

describe("Table", () => {
  it("renders tables inside an overflow-auto scroll region", async () => {
    await withOnly("table", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".table-scroll");
      const body = story(page);
      assert.ok((await body.locator("table.table").count()) >= 4);
      assert.match(await body.locator("table.table caption").first().innerText(), /Recent invoices/);

      const scroller = body.locator(".table-scroll").first();
      assert.equal(await scroller.getAttribute("role"), "region");
      assert.equal(await scroller.getAttribute("aria-label"), "Responsive table");
      assert.equal(await scroller.evaluate((el) => el.tabIndex), 0);
      const metrics = await scroller.evaluate((el) => ({
        overflowX: getComputedStyle(el).overflowX,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      }));
      assert.equal(metrics.overflowX, "auto");
      // The story table (3 short columns) fits the 390px viewport, so
      // scrollWidth == clientWidth here; the wrapper contract is the
      // auto overflow above, not actual overflow at this width.
      assert.ok(metrics.scrollWidth >= metrics.clientWidth, JSON.stringify(metrics));
      assert.deepEqual(errors, []);
    });
  });
});

describe("CodeBlock", () => {
  it("scrolls long lines internally, copies, and keeps collapsed content in the DOM", async () => {
    await withOnly("codeblock", async ({ page, errors }) => {
      await assertCleanRender(page, errors, ".code-block");
      const body = story(page);
      const blocks = body.locator(".code-block");
      assert.equal(await blocks.count(), 5);

      const filenames = await blocks.locator(".code-block-filename").evaluateAll((els) =>
        els.map((el) => el.textContent.trim()),
      );
      assert.deepEqual(filenames, ["totals.js", "fix.patch", "long-file.js", "highlight.js"]);

      const content = blocks.first().locator(".code-block-content");
      const metrics = await content.evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        overflowX: getComputedStyle(el).overflowX,
      }));
      assert.ok(metrics.scrollWidth > metrics.clientWidth, JSON.stringify(metrics));
      assert.equal(metrics.overflowX, "auto");
      const scrolled = await content.evaluate((el) => {
        el.scrollLeft = 120;
        return el.scrollLeft;
      });
      assert.ok(scrolled > 0);

      const copy = blocks.first().locator(".code-block-copy");
      assert.equal(await copy.getAttribute("aria-label"), "Copy code");
      await copy.click();
      let copiedLabel = "";
      for (let attempt = 0; attempt < 40; attempt += 1) {
        copiedLabel = (await copy.getAttribute("aria-label")) ?? "";
        if (copiedLabel === "Copied") break;
        await page.waitForTimeout(250);
      }
      assert.equal(copiedLabel, "Copied");

      const collapsed = body.locator(".code-block", { hasText: "long-file.js" }).first();
      assert.match(await collapsed.getAttribute("style"), /--code-block-collapsed-height/);
      assert.match(await collapsed.locator(".code-block-content").innerText(), /return fetch/);
      assert.equal(await collapsed.locator(".code-block-copy").getAttribute("aria-label"), "Copy code");

      // The collapsed example must actually collapse at 88px and expand
      // through its show-more button (mount reads the inline variable even
      // when init runs on a detached node).
      const collapsedContent = collapsed.locator(".code-block-content");
      const collapsedHeight = await collapsedContent.evaluate((el) => el.getBoundingClientRect().height);
      assert.ok(collapsedHeight <= 90, `collapsed content should be ~88px, got ${collapsedHeight}`);
      const showMore = collapsed.locator(".code-block-show-more");
      assert.equal(await showMore.count(), 1);
      assert.equal(await showMore.getAttribute("aria-expanded"), "false");
      await showMore.click();
      assert.equal(await showMore.getAttribute("aria-expanded"), "true");
      const expandedHeight = await collapsedContent.evaluate((el) => el.getBoundingClientRect().height);
      assert.ok(expandedHeight > collapsedHeight, "expanding reveals the full content height");

      assert.ok((await body.locator(".code-block.line-numbers").count()) >= 1);
      assert.ok((await body.locator(".line-highlight[data-line='2-3']").count()) >= 1);

      // Sin header: no hay fila de archivo y el copy flota en la esquina
      // superior derecha, clicable por encima del código.
      const noHeader = body.locator(".code-block.no-header");
      assert.equal(await noHeader.count(), 1);
      assert.equal(await noHeader.locator(".code-block-header").count(), 0);
      assert.equal(await noHeader.locator(".code-block-filename").count(), 0);
      const floatingCopy = noHeader.locator(".code-block-copy");
      assert.equal(await floatingCopy.count(), 1);
      const floatingBox = await floatingCopy.boundingBox();
      const noHeaderBox = await noHeader.boundingBox();
      assert.ok(floatingBox && noHeaderBox, "no-header block and copy should have boxes");
      assert.ok(
        Math.abs(noHeaderBox.x + noHeaderBox.width - (floatingBox.x + floatingBox.width)) <= 12,
        `copy should hug the right edge: ${JSON.stringify({ floatingBox, noHeaderBox })}`,
      );
      assert.ok(
        Math.abs(floatingBox.y - noHeaderBox.y) <= 12,
        `copy should hug the top edge: ${JSON.stringify({ floatingBox, noHeaderBox })}`,
      );
      await floatingCopy.click();
      let floatingLabel = "";
      for (let attempt = 0; attempt < 40; attempt += 1) {
        floatingLabel = (await floatingCopy.getAttribute("aria-label")) ?? "";
        if (floatingLabel === "Copied") break;
        await page.waitForTimeout(250);
      }
      assert.equal(floatingLabel, "Copied");

      // La banda 2-3 tiene que cubrir exactamente las filas 2 y 3: antes el
      // JS medía el padding sobre el bloque desacoplado (0) y corría todo
      // el highlight un padding hacia arriba.
      const alignment = await body
        .locator(".line-highlight[data-line='2-3']")
        .first()
        .evaluate((el) => {
          const content = el.closest(".code-block-content");
          const bandRect = el.getBoundingClientRect();
          const rows = content.querySelectorAll(".line-numbers-rows > span");
          const row2 = rows[1].getBoundingClientRect();
          const row3 = rows[2].getBoundingClientRect();
          return { bandTop: bandRect.top, bandBottom: bandRect.bottom, row2Top: row2.top, row3Bottom: row3.bottom };
        });
      assert.ok(Math.abs(alignment.bandTop - alignment.row2Top) <= 2, `highlight top: ${JSON.stringify(alignment)}`);
      assert.ok(Math.abs(alignment.bandBottom - alignment.row3Bottom) <= 2, `highlight bottom: ${JSON.stringify(alignment)}`);
      assert.deepEqual(errors, []);
    });
  });
});
