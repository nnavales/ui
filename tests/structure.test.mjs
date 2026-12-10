import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, loadCatalog, storyBodyOverflow } from "./helpers/catalog.mjs";

const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

let browser;
before(async () => {
  browser = await launchBrowser();
});
after(async () => {
  await browser?.close();
});

async function open(only, viewport = MOBILE) {
  const loaded = await loadCatalog(browser, { only, viewport });
  loaded.page.setDefaultTimeout(10000);
  return loaded;
}

// Poll until fn returns a truthy value or times out. Used where component
// init or a CSS transition makes the state land a frame or two later.
async function until(fn, timeout = 5000) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeout) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw lastError ?? new Error("until: condition never became true");
}

async function assertRenders(page, errors, rootSelector, { rootVisible = true } = {}) {
  assert.ok((await page.locator(".story").count()) >= 1, "expected at least one .story");
  assert.deepEqual(errors, [], `page errors: ${errors.join("; ")}`);
  const overflow = await storyBodyOverflow(page);
  assert.ok(overflow.length >= 1, "expected at least one .story-body");
  for (const value of overflow) {
    assert.ok(value <= 1, `story-body horizontal overflow ${value}px exceeds 1px`);
  }
  const root = page.locator(rootSelector).first();
  assert.ok((await root.count()) >= 1, `expected root ${rootSelector} to be present`);
  if (rootVisible) {
    assert.ok(await root.isVisible(), `expected root ${rootSelector} to be visible`);
  }
}

const COMPONENTS = [
  { slug: "accordion", root: ".accordion" },
  { slug: "tabs", root: ".tabs" },
  { slug: "pagination", root: ".pagination" },
  { slug: "dialog", root: ".dialog", rootVisible: false },
  { slug: "sheet", root: ".sheet", rootVisible: false },
  { slug: "tooltip", root: ".tooltip" },
  { slug: "hovercard", root: ".hover-card" },
  { slug: "carousel", root: ".carousel" },
  { slug: "resizable", root: ".resizable-group" },
  { slug: "sidebar", root: ".story .sidebar" },
  { slug: "combobox", root: ".combobox" },
  { slug: "command", root: ".command", rootVisible: false },
  { slug: "dropdownmenu", root: ".dropdown-menu" },
  { slug: "contextmenu", root: ".context-menu" },
  { slug: "navigationmenu", root: ".navigation-menu" },
];

describe("structure components render at 390px", () => {
  for (const { slug, root, rootVisible } of COMPONENTS) {
    it(`${slug} renders with no errors and no story overflow`, async () => {
      const { page, errors, close } = await open(slug);
      try {
        await assertRenders(page, errors, root, { rootVisible: rootVisible !== false });
      } finally {
        await close();
      }
    });
  }
});

describe("Accordion", () => {
  it("clicking a trigger toggles aria-expanded and panel state", async () => {
    const { page, errors, close } = await open("accordion");
    try {
      const accordion = page.locator(".accordion").first();
      const item = accordion.locator(".accordion-item").first();
      const trigger = item.locator(".accordion-trigger");
      const content = item.locator(".accordion-content");

      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.equal(await item.getAttribute("data-open"), null);
      assert.equal(await content.getAttribute("aria-hidden"), "true");
      const closedHeight = (await content.boundingBox()).height;

      await trigger.click();
      await until(async () => (await trigger.getAttribute("aria-expanded")) === "true");
      await page.waitForTimeout(350);
      assert.notEqual(await item.getAttribute("data-open"), null, "item should carry data-open when open");
      assert.equal(await content.getAttribute("aria-hidden"), null, "open content should not be aria-hidden");
      const openHeight = (await content.boundingBox()).height;
      assert.ok(openHeight > closedHeight + 10, `open panel height ${openHeight} should exceed closed ${closedHeight}`);

      await trigger.click();
      await until(async () => (await trigger.getAttribute("aria-expanded")) === "false");
      assert.equal(await item.getAttribute("data-open"), null);
      assert.equal(await content.getAttribute("aria-hidden"), "true");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Tabs", () => {
  it("clicking the second tab activates it and swaps panel visibility", async () => {
    const { page, errors, close } = await open("tabs");
    try {
      const tabs = page.locator(".tabs").first();
      const triggers = tabs.locator(".tabs-trigger");
      const panels = tabs.locator(".tabs-content");

      assert.equal(await triggers.nth(0).getAttribute("aria-selected"), "true");
      assert.equal(await panels.nth(0).getAttribute("hidden"), null, "first panel starts unhidden");
      assert.ok(await panels.nth(0).isVisible(), "first panel starts visible");
      assert.ok(!(await panels.nth(1).isVisible()), "second panel starts hidden");

      await triggers.nth(1).click();
      await until(async () => (await triggers.nth(1).getAttribute("aria-selected")) === "true");
      assert.equal(await triggers.nth(0).getAttribute("aria-selected"), "false");
      assert.ok(await panels.nth(1).isVisible(), "second panel becomes visible");
      assert.ok(!(await panels.nth(0).isVisible()), "first panel becomes hidden");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Pagination", () => {
  it("exposes page links and disabled prev state with aria-current on page 2", async () => {
    const { page, errors, close } = await open("pagination");
    try {
      // The story is CSS-only (no JS moves aria-current), so assert the
      // static contract and that clicking a page link does not move it.
      const pager = page.locator(".pagination").first();
      const links = pager.locator(".pagination-link");
      assert.equal(await links.count(), 4, "expected page links 1, 2, 3, 12");
      assert.deepEqual(
        (await links.allInnerTexts()).map((text) => text.trim()),
        ["1", "2", "3", "12"],
      );

      const current = pager.locator('[aria-current="page"]');
      assert.equal(await current.count(), 1);
      assert.equal((await current.innerText()).trim(), "2");

      assert.ok(await pager.locator(".pagination-previous").isDisabled(), "prev starts disabled");
      assert.ok(await pager.locator(".pagination-next").isEnabled(), "next starts enabled");

      await links.filter({ hasText: /^3$/ }).click();
      await page.waitForTimeout(200);
      assert.equal((await pager.locator('[aria-current="page"]').innerText()).trim(), "2",
        "CSS-only pager keeps aria-current on page 2 after clicking page 3");

      const simple = page.locator(".pagination").nth(1);
      assert.equal(await simple.locator(".pagination-link").count(), 0);
      assert.ok(await simple.locator(".pagination-previous").isDisabled());
      assert.ok(await simple.locator(".pagination-next").isEnabled());
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Dialog", () => {
  it("trigger opens the dialog, Cancel closes it, and Escape closes it after reopening", async () => {
    const { page, errors, close } = await open("dialog");
    try {
      const trigger = page.locator(".story .modal-open[data-modal-target]").first();
      const targetId = await trigger.getAttribute("data-modal-target");
      const dialog = page.locator(`#${targetId}`);
      assert.equal(await dialog.getAttribute("role"), "dialog");
      assert.ok(!(await dialog.isVisible()), "dialog starts hidden");

      await trigger.click();
      await until(async () => (await dialog.getAttribute("data-open")) !== null);
      assert.equal(await dialog.getAttribute("hidden"), null, "open dialog drops hidden");
      assert.ok(await dialog.isVisible(), "dialog is visible after trigger click");

      await dialog.locator(".modal-close").first().click();
      await until(async () => (await dialog.getAttribute("hidden")) !== null);
      assert.ok(!(await dialog.isVisible()), "dialog hidden after Cancel");

      await trigger.click();
      await until(async () => (await dialog.getAttribute("data-open")) !== null);
      await page.keyboard.press("Escape");
      await until(async () => (await dialog.getAttribute("hidden")) !== null);
      assert.ok(!(await dialog.isVisible()), "dialog hidden after Escape");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Sheet", () => {
  it("trigger opens the sheet panel and the injected close button closes it", async () => {
    const { page, errors, close } = await open("sheet");
    try {
      const trigger = page.locator(".story .modal-open[data-modal-target]").first();
      const targetId = await trigger.getAttribute("data-modal-target");
      const sheet = page.locator(`#${targetId}`);
      assert.ok((await sheet.getAttribute("class")).split(/\s+/).includes("sheet"));
      assert.ok(!(await sheet.isVisible()), "sheet starts hidden");

      await trigger.click();
      await until(async () => (await sheet.getAttribute("data-open")) !== null);
      assert.ok(await sheet.isVisible(), "sheet is visible after trigger click");

      const closeButton = sheet.locator(".sheet-close");
      assert.equal(await closeButton.count(), 1, "Sheet.init injects one .sheet-close button");
      await closeButton.click();
      await until(async () => (await sheet.getAttribute("hidden")) !== null);
      assert.ok(!(await sheet.isVisible()), "sheet hidden after close button");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Tooltip", () => {
  it("focus shows the tooltip, Escape hides it, and hover shows it again", async () => {
    const { page, errors, close } = await open("tooltip");
    try {
      const host = page.locator(".tooltip").first();
      const trigger = host.locator("button").first();
      const content = host.locator(".tooltip-content");
      assert.equal(await content.getAttribute("role"), "tooltip");
      assert.ok(!(await content.isVisible()), "tooltip content starts hidden");

      await trigger.focus();
      await until(async () => (await host.getAttribute("data-open")) !== null);
      await page.waitForTimeout(200);
      assert.ok(await content.isVisible(), "tooltip visible on focus");

      await page.keyboard.press("Escape");
      await until(async () => (await host.getAttribute("data-open")) === null);

      await trigger.hover();
      await until(async () => (await host.getAttribute("data-open")) !== null);
      await page.waitForTimeout(200);
      assert.ok(await content.isVisible(), "tooltip visible on hover");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("HoverCard", () => {
  it("focusing the trigger shows the card content", async () => {
    const { page, errors, close } = await open("hovercard");
    try {
      const host = page.locator(".hover-card").first();
      const trigger = host.locator("button").first();
      const content = host.locator(".hover-card-content");
      assert.ok(!(await content.isVisible()), "card content starts hidden");

      await trigger.focus();
      await until(async () => (await host.getAttribute("data-open")) !== null);
      await page.waitForTimeout(200);
      assert.ok(await content.isVisible(), "card content visible on focus");
      assert.match(await content.innerText(), /Card title/);
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Carousel", () => {
  it("next advances the live region slide text and prev returns", async () => {
    const { page, errors, close } = await open("carousel");
    try {
      const carousel = page.locator(".carousel").first();
      const live = carousel.locator("[aria-live]").first();
      await until(async () => (await live.innerText()).includes("Slide 1 of 4"));
      assert.equal(await carousel.locator(".carousel-item").count(), 4);
      assert.ok(await carousel.locator(".carousel-prev").isDisabled(), "prev disabled on first slide");

      await carousel.locator(".carousel-next").click();
      await until(async () => (await live.innerText()).includes("Slide 2 of 4"));
      const transform = await carousel.locator(".carousel-content").evaluate((el) => el.style.transform);
      assert.match(transform, /translate3d\(-\d+(\.\d+)?px, 0px, 0px\)/, "content transform moves on next");

      await carousel.locator(".carousel-prev").click();
      await until(async () => (await live.innerText()).includes("Slide 1 of 4"));
      assert.ok(await carousel.locator(".carousel-prev").isDisabled(), "prev disabled again back on first slide");

      // Dots must be clickable on their own: a neighbor must not intercept.
      await carousel.locator(".carousel-dot").nth(2).click();
      await until(async () => (await live.innerText()).includes("Slide 3 of 4"));
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Resizable", () => {
  it("exposes a focusable separator handle whose arrow keys resize the panels", async () => {
    const { page, errors, close } = await open("resizable");
    try {
      const group = page.locator(".resizable-group").first();
      assert.equal(await group.locator(".resizable-panel").count(), 2);
      const handle = group.locator(".resizable-handle").first();
      assert.equal(await handle.getAttribute("role"), "separator");
      assert.equal(await handle.getAttribute("tabindex"), "0");
      const before = Number(await handle.getAttribute("aria-valuenow"));
      assert.ok(Number.isFinite(before), "handle carries a numeric aria-valuenow");

      await handle.focus();
      assert.ok(await handle.evaluate((el) => document.activeElement === el), "handle is focusable");

      await page.keyboard.press("ArrowRight");
      await until(async () => Number(await handle.getAttribute("aria-valuenow")) === before + 2);
      await page.keyboard.press("ArrowLeft");
      await until(async () => Number(await handle.getAttribute("aria-valuenow")) === before);
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Sidebar on desktop", () => {
  it("a catalog group label button toggles its content and aria-expanded", async () => {
    const { page, errors, close } = await open("sidebar", DESKTOP);
    try {
      const group = page
        .locator("#nav-groups .sidebar-group", { has: page.locator("button.sidebar-group-label") })
        .first();
      const label = group.locator("button.sidebar-group-label");
      const content = group.locator(".sidebar-group-content");

      assert.equal(await label.getAttribute("aria-expanded"), "true");
      assert.equal(await content.getAttribute("hidden"), null);
      assert.ok(await content.isVisible(), "group content starts visible");

      await label.click();
      await until(async () => (await label.getAttribute("aria-expanded")) === "false");
      assert.notEqual(await content.getAttribute("hidden"), null, "content hidden after collapse");
      assert.ok(!(await content.isVisible()), "group content not visible after collapse");

      await label.click();
      await until(async () => (await label.getAttribute("aria-expanded")) === "true");
      assert.equal(await content.getAttribute("hidden"), null);
      assert.ok(await content.isVisible(), "group content visible again after expand");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Sidebar on mobile", () => {
  it("#sidebar-toggle opens body[data-sidebar-open], #sidebar-collapse closes it, and a backdrop click closes it after reopening", async () => {
    const { page, errors, close } = await open("sidebar", MOBILE);
    try {
      const bodyOpen = () => page.evaluate(() => document.body.hasAttribute("data-sidebar-open"));
      const toggle = page.locator("#sidebar-toggle");
      assert.ok(await toggle.isVisible(), "#sidebar-toggle visible at 390px");

      await toggle.click();
      await until(async () => await bodyOpen());

      const collapse = page.locator(".sidebar-header #sidebar-collapse");
      assert.equal(await collapse.count(), 1, "collapse button lives in the sidebar header");
      assert.ok(await collapse.isVisible(), "#sidebar-collapse visible while sidebar open");
      await collapse.click();
      await until(async () => !(await bodyOpen()));

      await toggle.click();
      await until(async () => await bodyOpen());
      const backdrop = page.locator("#sidebar-backdrop");
      await until(async () => await backdrop.isVisible().catch(() => false));
      assert.ok(await backdrop.isVisible(), "backdrop visible while sidebar open");
      // Playwright's locator.click targets the backdrop centre, which sits
      // under the open sidebar. Click a point that hits the backdrop itself.
      const hitId = await page.evaluate(() => document.elementFromPoint(360, 400)?.id ?? "");
      assert.equal(hitId, "sidebar-backdrop", "element at (360, 400) should be the backdrop");
      await page.mouse.click(360, 400);
      await until(async () => !(await bodyOpen()));
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Combobox", () => {
  it("clicking the input opens the listbox and selecting items sets the input value", async () => {
    const { page, errors, close } = await open("combobox");
    try {
      const root = page.locator(".combobox").first();
      const input = root.locator(".combobox-input").first();
      assert.equal(await root.locator(".combobox-item").count(), 4);
      assert.equal(await root.getAttribute("data-open"), null, "listbox starts closed");

      await input.click();
      await until(async () => (await root.getAttribute("data-open")) !== null);
      assert.equal(await input.getAttribute("aria-expanded"), "true");
      assert.ok(await root.locator(".combobox-content").isVisible(), "listbox content visible");
      assert.equal(await root.locator(".combobox-item:visible").count(), 4);

      const vue = root.locator(".combobox-item[data-value='vue']");
      await vue.click();
      await until(async () => (await input.inputValue()) === "Vue");
      assert.equal(await vue.getAttribute("aria-selected"), "true");
      assert.equal(await root.getAttribute("data-open"), null, "listbox closes after selection");

      await input.fill("sve");
      await until(async () => (await root.locator(".combobox-item:visible").count()) === 1);
      assert.match(await root.locator(".combobox-item:visible").innerText(), /Svelte/);
      await root.locator(".combobox-item[data-value='svelte']").click();
      await until(async () => (await input.inputValue()) === "Svelte");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("Command", () => {
  it("typing in .command-input filters items and leaves none visible for a nonsense query", async () => {
    const { page, errors, close } = await open("command");
    try {
      const trigger = page.locator(".story .modal-open[data-modal-target]").first();
      const targetId = await trigger.getAttribute("data-modal-target");
      const dialog = page.locator(`#${targetId}`);
      await trigger.click();
      await until(async () => (await dialog.getAttribute("data-open")) !== null);

      const command = dialog.locator(".command");
      const input = command.locator(".command-input");
      assert.equal(await command.locator(".command-item:visible").count(), 3);

      await input.fill("sidebar");
      await until(async () => (await command.locator(".command-item:visible").count()) === 1);
      assert.match(await command.locator(".command-item:visible").innerText(), /Toggle sidebar/);

      await input.fill("zzzzqq");
      await until(async () => (await command.locator(".command-item:visible").count()) === 0);
      const empty = command.locator(".command-empty");
      await until(async () => (await empty.count()) === 1 && (await empty.isVisible()));
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  it("the Empty variant shows .command-empty", async () => {
    const { page, errors, close } = await open("command");
    try {
      const trigger = page.locator(".story .modal-open[data-modal-target]", { hasText: "Empty" }).first();
      const targetId = await trigger.getAttribute("data-modal-target");
      const dialog = page.locator(`#${targetId}`);
      await trigger.click();
      await until(async () => (await dialog.getAttribute("data-open")) !== null);

      const empty = dialog.locator(".command-empty");
      assert.equal(await empty.count(), 1);
      assert.ok(await empty.isVisible(), ".command-empty visible in the Empty variant");
      assert.match(await empty.innerText(), /No matching commands/);

      await dialog.locator(".command-input").fill("zzzzqq");
      await page.waitForTimeout(200);
      assert.ok(await empty.isVisible(), ".command-empty still visible after a nonsense query");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("DropdownMenu", () => {
  it("trigger opens the menu and clicking an item closes it", async () => {
    const { page, errors, close } = await open("dropdownmenu");
    try {
      const menu = page.locator(".dropdown-menu").first();
      const trigger = menu.locator(".dropdown-menu-trigger");
      const content = menu.locator(".dropdown-menu-content");
      assert.equal(await menu.getAttribute("data-open"), null);
      assert.ok(!(await content.isVisible()), "menu content starts hidden");

      await trigger.click();
      await until(async () => (await menu.getAttribute("data-open")) !== null);
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.ok(await content.isVisible(), "menu content visible after trigger click");

      await menu.locator(".dropdown-menu-item[data-value='profile']").click();
      await until(async () => (await menu.getAttribute("data-open")) === null);
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.ok(!(await content.isVisible()), "menu content hidden after item click");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("ContextMenu", () => {
  it("right-click opens the menu and Escape closes it", async () => {
    const { page, errors, close } = await open("contextmenu");
    try {
      const menu = page.locator(".context-menu").first();
      const trigger = menu.locator(".context-menu-trigger").first();
      const content = menu.locator(".context-menu-content");
      assert.equal(await menu.getAttribute("data-open"), null);
      assert.ok(!(await content.isVisible()), "menu content starts hidden");

      await trigger.click({ button: "right" });
      await until(async () => (await menu.getAttribute("data-open")) !== null);
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.ok(await content.isVisible(), "menu content visible after right-click");

      await page.keyboard.press("Escape");
      await until(async () => (await menu.getAttribute("data-open")) === null);
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.ok(!(await content.isVisible()), "menu content hidden after Escape");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});

describe("NavigationMenu", () => {
  it("hover opens a panel, hovering another trigger switches, Escape closes, and focus reopens", async () => {
    const { page, errors, close } = await open("navigationmenu");
    try {
      const nav = page.locator(".navigation-menu").first();
      const triggers = nav.locator(".navigation-menu-trigger");
      const items = nav.locator(".navigation-menu-item");
      // Story order: Home (link), Products, Company, Resources, Pricing.
      const productsItem = items.nth(1);
      const companyItem = items.nth(2);

      await triggers.nth(0).hover();
      await until(async () => (await productsItem.getAttribute("data-open")) !== null);
      assert.equal(await triggers.nth(0).getAttribute("aria-expanded"), "true");
      assert.ok(await productsItem.locator(".navigation-menu-content").isVisible(), "Products panel visible on hover");

      await triggers.nth(1).hover();
      await until(async () => (await companyItem.getAttribute("data-open")) !== null);
      assert.equal(await productsItem.getAttribute("data-open"), null, "Products panel closes when Company opens");
      assert.equal(await triggers.nth(0).getAttribute("aria-expanded"), "false");
      assert.equal(await triggers.nth(1).getAttribute("aria-expanded"), "true");
      assert.ok(await companyItem.locator(".navigation-menu-content").isVisible(), "Company panel visible after switch");

      await page.keyboard.press("Escape");
      await until(async () => (await companyItem.getAttribute("data-open")) === null);
      assert.equal(await triggers.nth(1).getAttribute("aria-expanded"), "false");

      // A pointer click after hover must keep the panel open, not toggle it shut.
      await triggers.nth(0).hover();
      await until(async () => (await productsItem.getAttribute("data-open")) !== null);
      await triggers.nth(0).click();
      assert.equal(await triggers.nth(0).getAttribute("aria-expanded"), "true", "click after hover keeps the panel open");
      assert.notEqual(await productsItem.getAttribute("data-open"), null, "panel stays open after click");
      await page.keyboard.press("Escape");
      await until(async () => (await productsItem.getAttribute("data-open")) === null);

      await triggers.nth(0).click({ force: true });
      await until(async () => (await productsItem.getAttribute("data-open")) !== null);
      assert.equal(await triggers.nth(0).getAttribute("aria-expanded"), "true");
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });
});
