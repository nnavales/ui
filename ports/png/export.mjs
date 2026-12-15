#!/usr/bin/env node
// Rasterize a template (or, without one, the built catalog) to PNG.
// Template mode (--input/--template) captures `.post` at --scale in
// both themes; legacy mode screenshots the built catalog for
// `npm run export`. See docs/PNG.md.
import { chromium } from "playwright-core";
import { parse, resolve, dirname, basename } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { mkdirSync, existsSync, readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  const value = index >= 0 ? args[index + 1] : undefined;
  return value && !value.startsWith("--") ? value : fallback;
};
const has = (name) => args.includes(name);

const WIDTH = 1024;
const HEIGHT = 576;

const templateFlag = flag("--template", "");
const inputFlag = flag("--input", "");
const positionalData = args.find((arg) => arg.endsWith(".json") || arg.trim().startsWith("{")) || "";
const dataFlag = flag("--data", "") || positionalData;
let postData;
if (dataFlag) {
  const isInline = dataFlag.trim().startsWith("{");
  const dataLabel = dataFlag === "-" ? "stdin" : isInline ? "inline JSON" : resolve(process.cwd(), dataFlag);
  try {
    const raw = dataFlag === "-" ? readFileSync(0, "utf8") : isInline ? dataFlag : readFileSync(dataLabel, "utf8");
    postData = JSON.parse(raw);
  } catch (error) {
    console.error(`png port: cannot read --data (${dataLabel}): ${error.message}`);
    process.exit(1);
  }
  if (!postData || typeof postData !== "object" || Array.isArray(postData)) {
    console.error(`png port: --data must be a JSON object (${dataLabel})`);
    process.exit(1);
  }
  if (postData.template !== undefined && typeof postData.template !== "string") {
    console.error(`png port: --data "template" must be a string (${dataLabel})`);
    process.exit(1);
  }
}

const templateMode = Boolean(templateFlag || inputFlag || dataFlag);
const dataSlug = typeof postData?.template === "string" ? basename(postData.template, ".html") : "";
if (templateFlag && dataSlug && basename(templateFlag, ".html") !== dataSlug) {
  console.error(`png port: --template "${templateFlag}" conflicts with --data template "${postData.template}"`);
  process.exit(1);
}
if (dataFlag && !templateFlag && !inputFlag && !dataSlug) {
  console.error(`png port: --data needs a "template" field (or pass --template)`);
  process.exit(1);
}

const resolveTemplate = (value) => {
  if (!value) return resolve(ROOT, "ports/web/dist/index.html");
  if (value.includes("/") || value.endsWith(".html")) return resolve(process.cwd(), value);
  return resolve(ROOT, "ports/png", `${value}.html`);
};
const input = resolveTemplate(templateFlag || inputFlag || dataSlug);
if (!existsSync(input)) {
  console.error(`png port: input not found: ${input}`);
  process.exit(1);
}

// Data is the only input a template takes: required fields per template,
// unknown fields rejected so typos fail here instead of rendering empty.
const SCHEMAS = {
  agenda: [["days"], ["template", "kicker", "title", "subtitle", "footer"]],
  "breaking-news": [["title"], ["template", "pill", "time", "support", "source", "footer", "ambient"]],
  chart: [["data"], ["template", "preset", "palette", "labels", "barWidth", "kicker", "title", "subtitle", "footer"]],
  code: [["code"], ["template", "language", "kicker", "title", "subtitle", "footer"]],
  diagram: [["source"], ["template", "kicker", "title", "footer"]],
  "fact-check": [["verdict", "claim"], ["template", "kicker", "verdictColor", "verdictSub", "evidence", "source", "footer"]],
  hemicycle: [["parties"], ["template", "kicker", "title", "subtitle", "footer"]],
  kpi: [["label", "value"], ["template", "kicker", "support", "delta", "deltaTone", "footer", "ambient"]],
  map: [["regions", "list"], ["template", "title", "heading", "footer", "palette"]],
  "market-quote": [["price", "chart"], ["template", "kicker", "delta", "deltaTone", "stats", "footer", "ambient"]],
  "myth-vs-reality": [["mito", "realidad"], ["template", "kicker", "title", "footer"]],
  "open-graph": [["title"], ["template", "pill", "description", "media", "handle", "site", "ambient"]],
  pictogram: [["filled", "total"], ["template", "kicker", "title", "fraction", "note", "cols", "footer"]],
  poll: [["options"], ["template", "kicker", "title", "note", "footer"]],
  quadrant: [["data"], ["template", "labels", "title", "footer"]],
  quote: [["quote", "name"], ["template", "role", "initials", "footer"]],
  ranking: [["rows"], ["template", "kicker", "title", "subtitle", "footer"]],
  table: [["headers", "rows"], ["template", "kicker", "title", "subtitle", "note", "footer"]],
  "thread-cover": [["title"], ["template", "pill", "support", "handle", "cta", "ambient"]],
  tierlist: [["rows"], ["template", "title", "footer"]],
  timeline: [["items"], ["template", "kicker", "title", "footer"]],
};
if (templateMode) {
  if (!dataFlag) {
    console.error("png port: --data is required for templates (see ports/png/examples/)");
    process.exit(1);
  }
  const schema = SCHEMAS[basename(input, ".html")];
  if (schema) {
    const [required, optional] = schema;
    const allowed = new Set([...required, ...optional]);
    const unknown = Object.keys(postData).filter((key) => !allowed.has(key));
    const missing = required.filter((key) => postData[key] === undefined);
    if (unknown.length) {
      console.error(`png port: unknown --data field(s) for ${basename(input, ".html")}: ${unknown.join(", ")} (allowed: ${[...allowed].join(", ")})`);
      process.exit(1);
    }
    if (missing.length) {
      console.error(`png port: missing required --data field(s): ${missing.join(", ")}`);
      process.exit(1);
    }
    if (postData.deltaTone !== undefined && postData.deltaTone !== "up" && postData.deltaTone !== "down") {
      console.error(`png port: deltaTone must be "up" or "down"`);
      process.exit(1);
    }
  }
}

const width = Number(flag("--width", String(templateMode ? WIDTH : 1280)));
const height = Number(flag("--height", String(templateMode ? HEIGHT : 720)));
const scale = Number(flag("--scale", "2"));
const selector = flag("--selector", ".post");
const fullPage = !templateMode && has("--full-page");

const themeFlag = flag("--theme", templateMode ? "both" : "dark");
const themes = themeFlag === "both" ? ["dark", "light"] : [themeFlag];
for (const theme of themes) {
  if (theme !== "dark" && theme !== "light") {
    console.error(`png port: unknown theme "${theme}" (use dark, light or both)`);
    process.exit(1);
  }
}

const outDir = process.cwd() === ROOT ? resolve(ROOT, "ports/png/out") : resolve(process.cwd(), "out");
const defaultOutput = templateMode
  ? resolve(outDir, `${basename(input, ".html")}.png`)
  : resolve(ROOT, flag("--out", "ports/png/out/web.png"));
const outputFlag = flag("--out", "");
const withTheme = (path, theme) => {
  if (!templateMode || themes.length < 2) return path;
  const { dir, name, ext } = parse(path);
  return resolve(dir, `${name}-${theme}${ext || ".png"}`);
};

const chromiumCandidates = [
  process.env.CHROMIUM_PATH,
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
  "/snap/bin/chromium",
].filter(Boolean);
const chromiumPath = chromiumCandidates.find((path) => existsSync(path)) || "/usr/bin/chromium";
const browser = await chromium.launch({
  executablePath: chromiumPath,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--allow-file-access-from-files"],
});

try {
  for (const theme of themes) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: scale,
      reducedMotion: "reduce",
    });
    // Pass the theme by URL so templates can set it before their own
    // scripts run (ambient shaders capture theme tokens at init).
    // --data is injected the same way, before any template script.
    if (postData !== undefined) {
      await page.addInitScript((data) => { window.POST_DATA = data; }, postData);
    }
    const target = pathToFileURL(input);
    if (templateMode) target.searchParams.set("theme", theme);
    await page.goto(target.href, { waitUntil: "networkidle" });
    await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);

    if (templateMode) {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForSelector(selector, { state: "visible" });
      // Charts/cards paint async (peer autoload + ResizeObserver):
      // when a chart or code block is present, wait for its output.
      if (await page.locator(`${selector} .chart-card-canvas, ${selector} .chart-canvas`).count()) {
        await page.waitForSelector(`${selector} svg`, { timeout: 3000 }).catch(() => {});
      }
      if (await page.locator(`${selector} .code-block code`).count()) {
        await page.waitForSelector(`${selector} .code-block .token`, { timeout: 3000 }).catch(() => {});
      }
      await page.waitForTimeout(600);

      const box = await page.locator(selector).boundingBox();
      if (!box || Math.abs(box.width - width) > 1 || Math.abs(box.height - height) > 1) {
        console.warn(
          `png port: warning: ${selector} is ${box ? `${box.width}x${box.height}` : "missing"}, expected ${width}x${height}`,
        );
      }
    }

    const output = withTheme(outputFlag ? resolve(process.cwd(), outputFlag) : defaultOutput, theme);
    mkdirSync(dirname(output), { recursive: true });

    if (templateMode) {
      await page.locator(selector).screenshot({ path: output });
    } else {
      await page.screenshot({ path: output, fullPage });
    }
    console.log(`png port: ${output} (${width}x${height} @ ${scale}x, ${theme})`);
    await page.close();
  }
} finally {
  await browser.close();
}
