#!/usr/bin/env node
// Browser-level check of the single scale: the same component must resize
// when --u changes, and no computed style may be left unresolved.
import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const only = process.argv.find((arg) => arg.startsWith("--only="))?.slice(7);
const entry = pathToFileURL(resolve(ROOT, "ports/web/dist/index.html")).href +
  (only ? `?only=${encodeURIComponent(only)}` : "");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const runtimeErrors = [];
page.on("pageerror", (error) => runtimeErrors.push(`pageerror: ${error.message}`));
page.on("console", (msg) => {
  if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
});
await page.goto(entry, { waitUntil: "networkidle" });

const errors = [...runtimeErrors];
const check = (condition, message) => { if (!condition) errors.push(message); };
const storyCount = await page.$$eval(".story", (els) => els.length);
check(storyCount > 0, only ? `no stories matched --only=${only}` : "no stories rendered");
const px = async (selector, property) =>
  parseFloat(await page.$eval(selector, (el, prop) => getComputedStyle(el).getPropertyValue(prop), property));
const unit = () => page.$eval("html", (el) => parseFloat(el.dataset.u));

check(Math.abs(await unit() - 4) < 0.01, "default --u is not 4px");
if (await page.$(".btn")) check(Math.abs(await px(".btn", "height") - 28) < 0.5, "default button is not 28px");
if (await page.$(".card")) check(Math.abs(await px(".card", "border-radius") - 8) < 0.5, "radius is not 8px");
if (await page.$("[data-icon] svg")) {
  check(Math.abs(await px("[data-icon] svg", "width") - 14) < 0.5, "icon box is not 14px");
}

await page.click("#density-toggle");
check(Math.abs(await unit() - 3.5) < 0.01, "compact --u is not 3.5px");
if (await page.$(".btn")) check(Math.abs(await px(".btn", "height") - (await unit() * 6)) < 0.6, "compact button did not scale with --u");
await page.click("#density-toggle");

await page.click("#touch");
if (await page.$(".btn")) check(Math.abs(await px(".btn", "height") - 44) < 0.6, "touch button is not 44px");
check(Math.abs(await unit() - 4) < 0.01, "touch changed the global scale (it must not)");

// Resolve through a real property: getPropertyValue() returns calc() verbatim.
const jsTokens = await page.evaluate(() => {
  const resolve = (name, property = "font-size") => {
    const probe = document.createElement("div");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    probe.style.setProperty(property, `var(${name})`);
    document.documentElement.appendChild(probe);
    const value = getComputedStyle(probe).getPropertyValue(property).trim();
    probe.remove();
    return value;
  };
  return { radius: resolve("--radius"), shadow: resolve("--shadow-md", "box-shadow") };
});
check(!jsTokens.radius.includes("var(") && jsTokens.radius.endsWith("px"),
  `JS token resolution failed for --radius: ${jsTokens.radius}`);
check(!jsTokens.shadow.includes("var(") && jsTokens.shadow.length > 0,
  `JS token resolution failed for --shadow-md: ${jsTokens.shadow}`);

// Responsive contracts: intrinsic grids, container widths, viewport reflow.
const renderedTracks = async (className, width, customProperties = {}) =>
  page.evaluate(
    ({ className, width, customProperties }) => {
      const el = document.createElement("div");
      el.className = className;
      el.style.position = "absolute";
      el.style.visibility = "hidden";
      el.style.width = `${width}px`;
      for (const [name, value] of Object.entries(customProperties)) el.style.setProperty(name, value);
      for (let index = 0; index < 8; index += 1) el.append(document.createElement("div"));
      document.body.append(el);
      const tracks = getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).filter(Boolean);
      el.remove();
      return tracks.length;
    },
    { className, width, customProperties },
  );

check(await renderedTracks("grid", 496, { "--grid-min": "240px" }) === 2, ".grid did not honor --grid-min");
check(await renderedTracks("grid", 496, { "--grid-min": "320px" }) === 1, ".grid used a fixed track width instead of --grid-min");

const gridCardsWidths = [240, 496, 768, 1024, 1200];
const gridCardsCounts = [];
for (const width of gridCardsWidths) gridCardsCounts.push(await renderedTracks("grid-cards", width));
check(
  JSON.stringify(gridCardsCounts) === JSON.stringify([1, 2, 3, 4, 4]),
  `.grid-cards tracks at ${gridCardsWidths.join(", ")}px are ${gridCardsCounts.join(", ")}`,
);
check(await renderedTracks("grid-cards", 1536) === 4, ".grid-cards rendered more than four columns");

const tableScroll = await page.evaluate(() => {
  const scroll = document.createElement("div");
  scroll.className = "table-scroll";
  scroll.style.position = "absolute";
  scroll.style.visibility = "hidden";
  scroll.style.width = "240px";
  scroll.style.maxWidth = "100%";

  const table = document.createElement("table");
  table.className = "table";
  table.style.minWidth = "800px";
  table.innerHTML = `<tbody><tr><td class="table-cell">Wide content</td><td class="table-cell">More content</td></tr></tbody>`;
  scroll.append(table);
  document.body.append(scroll);

  const result = {
    overflowX: getComputedStyle(scroll).overflowX,
    clientWidth: scroll.clientWidth,
    scrollWidth: scroll.scrollWidth,
    minWidth: getComputedStyle(scroll).minWidth,
  };
  scroll.remove();
  return result;
});
check(tableScroll.overflowX === "auto", `.table-scroll overflow-x is ${tableScroll.overflowX}`);
check(tableScroll.scrollWidth > tableScroll.clientWidth, `.table-scroll has no local horizontal overflow: ${JSON.stringify(tableScroll)}`);

if (await page.evaluate(() => document.documentElement.dataset.input === "touch")) {
  await page.click("#touch");
}
for (const width of [320, 390, 768, 1024, 1440]) {
  await page.setViewportSize({ width, height: 800 });
  await page.waitForTimeout(60);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 1, `horizontal page overflow at ${width}px viewport: ${overflow}px`);
}

const layoutColumnsAt = async (width) => {
  await page.setViewportSize({ width, height: 800 });
  await page.waitForTimeout(60);
  return page.$eval(".layout", (el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length);
};
check(await layoutColumnsAt(900) === 1, ".layout did not collapse at max-width: 900px");
check(await layoutColumnsAt(901) === 2, ".layout did not restore two columns above 900px");

const unresolved = await page.evaluate(() => {
  const found = [];
  for (const element of document.querySelectorAll("body *")) {
    const style = getComputedStyle(element);
    for (const property of style) {
      if (property.startsWith("--")) continue;
      const value = style.getPropertyValue(property);
      if (value.includes("var(")) found.push(`${element.tagName}.${element.className}: ${property}`);
    }
  }
  return found.slice(0, 5);
});
check(unresolved.length === 0, `unresolved computed styles: ${unresolved.join(", ")}`);

await browser.close();
if (errors.length) {
  console.error(`check-web: ${errors.length} failure(s)`);
  errors.forEach((message) => console.error(`  ${message}`));
  process.exit(1);
}
console.log(
  `check-web: ok${only ? ` (only=${only})` : ""} ` +
  `(default, compact and touch contexts; responsive grids, containers, viewports and reflow)`,
);
