#!/usr/bin/env node
// Rasterize a template to PNG.
// Template mode (--input/--template) captures `.post` at --scale in
// both themes. See docs/PNG.md.
import { chromium } from "playwright-core";
import { parse, resolve, dirname, basename, delimiter, join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { mkdirSync, existsSync, readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  if (index >= 0) {
    const value = args[index + 1];
    return value && !value.startsWith("--") ? value : fallback;
  }
  const eq = args.find((arg) => arg.startsWith(`${name}=`));
  const value = eq ? eq.slice(name.length + 1) : "";
  return value || fallback;
};
const has = (name) => args.some((arg) => arg === name || arg.startsWith(`${name}=`));

const WIDTH = 1024;
const HEIGHT = 576;

const templateFlag = flag("--template", "");
const inputFlag = flag("--input", "");
const positionalData = args.find((arg) => !arg.startsWith("--") && (arg.endsWith(".json") || arg.trim().startsWith("{"))) || "";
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
  if (!value) {
    console.error(`png port: pass --template <name> or --input <page.html>`);
    process.exit(1);
  }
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
  agenda: [["days"], ["template", "lang", "kicker", "title", "subtitle", "footer"]],
  "breaking-news": [["title"], ["template", "lang", "pill", "time", "support", "source", "footer", "ambient"]],
  chart: [["data"], ["template", "lang", "preset", "palette", "colors", "labels", "barWidth", "lineWidth", "symbolSize", "ringWidth", "gaugeWidth", "nodeWidth", "gapWidth", "borderWidth", "kicker", "title", "subtitle", "footer"]],
  code: [["code"], ["template", "lang", "language", "kicker", "title", "subtitle", "footer"]],
  diagram: [["code"], ["template", "lang", "kicker", "title", "subtitle", "footer"]],
  "fact-check": [["verdict", "claim"], ["template", "lang", "kicker", "verdictColor", "verdictSub", "evidence", "source", "footer"]],
  hemicycle: [[], ["template", "lang", "kicker", "title", "subtitle", "footer", "parties", "rows", "legend", "president"]],
  kpi: [["label", "value"], ["template", "lang", "kicker", "support", "delta", "deltaTone", "footer", "ambient"]],
  map: [["regions", "list"], ["template", "lang", "title", "heading", "footer", "palette"]],
  "market-quote": [["price", "chart"], ["template", "lang", "kicker", "delta", "deltaTone", "stats", "footer", "ambient"]],
  "myth-vs-reality": [["mito", "realidad"], ["template", "lang", "kicker", "title", "footer"]],
  "open-graph": [["title"], ["template", "lang", "pill", "description", "media", "handle", "site", "ambient"]],
  pictogram: [["filled", "total"], ["template", "lang", "kicker", "title", "fraction", "note", "cols", "footer"]],
  poll: [["options"], ["template", "lang", "kicker", "title", "note", "footer"]],
  quadrant: [["data"], ["template", "lang", "labels", "title", "footer"]],
  quote: [["quote", "name"], ["template", "lang", "role", "initials", "footer"]],
  ranking: [["rows"], ["template", "lang", "kicker", "title", "subtitle", "footer"]],
  table: [["headers", "rows"], ["template", "lang", "kicker", "title", "subtitle", "note", "footer"]],
  "thread-cover": [["title"], ["template", "lang", "pill", "support", "handle", "cta", "ambient"]],
  tierlist: [["rows"], ["template", "lang", "title", "footer"]],
  timeline: [["items"], ["template", "lang", "kicker", "title", "footer"]],
};

// Nested shapes and ranges: a typo inside a list must fail by name here,
// not render half empty. Chart preset data keeps its own variety, so only
// the fixed-shape lists get checked key by key.
const failData = (message) => {
  console.error(`png port: --data ${message}`);
  process.exit(1);
};
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const checkKeys = (obj, allowed, where) => {
  const bad = Object.keys(obj).filter((key) => !allowed.includes(key));
  if (bad.length) failData(`"${where}" has unknown field(s): ${bad.join(", ")} (allowed: ${allowed.join(", ")})`);
};
const checkType = (value, types, where) => {
  if (value !== undefined && !types.includes(typeof value)) failData(`"${where}" must be a ${types.join(" or ")}`);
};
const checkArrayOf = (value, where) => {
  if (!Array.isArray(value)) failData(`"${where}" must be an array`);
  return value;
};
const checkRow = (row, allowed, where) => {
  if (!isObject(row)) failData(`"${where}" must be an object`);
  checkKeys(row, allowed, where);
  return row;
};
const checkNonEmpty = (value, where) => {
  const arr = checkArrayOf(value, where);
  if (!arr.length) failData(`"${where}" must not be empty`);
  return arr;
};
const CHART_PRESETS = ["line", "area", "area-stacked", "bar", "bar-grouped", "bar-stacked", "bar-horizontal-stacked", "waterfall", "scatter", "bubble", "histogram", "boxplot", "quadrant", "regression", "pie", "treemap", "sankey", "funnel", "heatmap-cartesian", "correlation-matrix", "scatter-matrix", "radar", "candlestick", "gauge", "map-argentina"];

function validateData(slug, d) {
  for (const field of ["kicker", "title", "subtitle", "pill", "time", "support", "source", "label", "quote", "role", "initials", "verdict", "claim", "verdictColor", "verdictSub", "fraction", "note", "delta", "stats", "heading", "handle", "cta", "site", "description", "media", "language", "preset"]) {
    checkType(d[field], ["string"], field);
  }
  checkType(d.code, ["string"], "code");
  checkType(d.price, ["string", "number"], "price");
  checkType(d.value, ["string", "number"], "value");
  checkType(d.labels, ["boolean"], "labels");
  checkType(d.ambient, ["boolean"], "ambient");
  if (d.barWidth !== undefined && typeof d.barWidth !== "number" && typeof d.barWidth !== "string") {
    failData(`"barWidth" must be a number or a string`);
  }
  for (const key of ["lineWidth", "symbolSize", "ringWidth", "gaugeWidth", "nodeWidth", "gapWidth", "borderWidth"]) {
    checkType(d[key], ["number"], key);
  }
  if (d.palette !== undefined) checkArrayOf(d.palette, "palette").forEach((c, i) => checkType(c, ["string"], `palette[${i}]`));
  if (d.footer !== undefined) {
    const footer = checkArrayOf(d.footer, "footer");
    if (footer.length !== 2) failData(`"footer" must have exactly two entries: handle and source`);
    footer.forEach((entry, i) => checkType(entry, ["string"], `footer[${i}]`));
  }
  if (d.evidence !== undefined) checkArrayOf(d.evidence, "evidence").forEach((entry, i) => checkType(entry, ["string"], `evidence[${i}]`));

  if (slug === "agenda") {
    checkNonEmpty(d.days, "days").forEach((day, i) => {
      const where = `days[${i}]`;
      checkRow(day, ["label", "number", "today", "events"], where);
      checkType(day.label, ["string"], `${where}.label`);
      checkType(day.number, ["string", "number"], `${where}.number`);
      checkType(day.today, ["boolean"], `${where}.today`);
      if (day.events !== undefined) checkArrayOf(day.events, `${where}.events`).forEach((event, j) => {
        const at = `${where}.events[${j}]`;
        checkRow(event, ["time", "text"], at);
        checkType(event.time, ["string"], `${at}.time`);
        checkType(event.text, ["string"], `${at}.text`);
      });
    });
  }
  if (slug === "chart") {
    if (d.preset !== undefined && !CHART_PRESETS.includes(d.preset)) failData(`"preset" "${d.preset}" is not a known chart preset (allowed: ${CHART_PRESETS.join(", ")})`);
    if (!d.data || typeof d.data !== "object") failData(`"data" must be an object`);
    if (d.colors !== undefined) checkArrayOf(d.colors, "colors").forEach((c, i) => checkType(c, ["string"], `colors[${i}]`));
  }
  if (slug === "hemicycle") {
    const hasRows = Array.isArray(d.rows);
    if (hasRows) {
      checkNonEmpty(d.rows, "rows").forEach((row, i) => {
        const where = `rows[${i}]`;
        if (!Array.isArray(row)) failData(`"${where}" must be an array`);
        row.forEach((seat, j) => {
          const at = `${where}[${j}]`;
          if (typeof seat === "string") return;
          if (!seat || typeof seat !== "object" || Array.isArray(seat)) failData(`"${at}" must be a color string or object`);
          checkRow(seat, ["color"], at);
          checkType(seat.color, ["string"], `${at}.color`);
        });
      });
      if (d.legend !== undefined) checkArrayOf(d.legend, "legend").forEach((item, i) => {
        const where = `legend[${i}]`;
        checkRow(item, ["name", "color", "seats"], where);
        checkType(item.name, ["string"], `${where}.name`);
        checkType(item.color, ["string"], `${where}.color`);
        if (item.seats !== undefined && (!Number.isInteger(item.seats) || item.seats < 0)) failData(`"${where}.seats" must be a non-negative integer`);
      });
      if (d.president !== undefined) {
        if (typeof d.president === "string") {
          // ok
        } else if (!d.president || typeof d.president !== "object" || Array.isArray(d.president)) {
          failData(`"president" must be a color string or object`);
        } else {
          checkRow(d.president, ["color"], "president");
          checkType(d.president.color, ["string"], "president.color");
        }
      }
    } else {
      const parties = checkNonEmpty(d.parties, "parties");
      parties.forEach((party, i) => {
        const where = `parties[${i}]`;
        checkRow(party, ["name", "seats", "color"], where);
        checkType(party.name, ["string"], `${where}.name`);
        checkType(party.color, ["string"], `${where}.color`);
        if (!Number.isInteger(party.seats) || party.seats < 0) failData(`"${where}.seats" must be a non-negative integer`);
      });
      if (!parties.some((party) => party.seats > 0)) failData(`"parties" seats must add up to more than 0`);
      if (d.president !== undefined) {
        if (typeof d.president === "string") {
          // ok
        } else if (!d.president || typeof d.president !== "object" || Array.isArray(d.president)) {
          failData(`"president" must be a color string or object`);
        } else {
          checkRow(d.president, ["color"], "president");
          checkType(d.president.color, ["string"], "president.color");
        }
      }
    }
  }
  if (slug === "map") {
    const regions = checkNonEmpty(d.regions, "regions");
    regions.forEach((region, i) => {
      const where = `regions[${i}]`;
      checkRow(region, ["name", "value"], where);
      if (region.name === undefined) failData(`"${where}.name" is required`);
      if (region.value === undefined) failData(`"${where}.value" is required`);
      checkType(region.name, ["string"], `${where}.name`);
      checkType(region.value, ["string"], `${where}.value`);
    });
    const list = checkNonEmpty(d.list, "list");
    list.forEach((item, i) => {
      const where = `list[${i}]`;
      checkRow(item, ["name", "color"], where);
      if (item.name === undefined) failData(`"${where}.name" is required`);
      if (item.color === undefined) failData(`"${where}.color" is required`);
      checkType(item.name, ["string"], `${where}.name`);
      checkType(item.color, ["string"], `${where}.color`);
    });
    const values = [...new Set(regions.map((region) => region.value))];
    if (d.palette !== undefined && d.palette.length !== values.length) {
      failData(`"palette" must have one colour per distinct region value (${values.length}), got ${d.palette.length}`);
    }
    list.forEach((item, i) => {
      if (!values.includes(item.name)) failData(`"list[${i}].name" "${item.name}" does not appear as any region value`);
    });
  }
  if (slug === "market-quote") {
    if (!isObject(d.chart)) failData(`"chart" must be an object`);
    checkKeys(d.chart, ["labels", "series"], "chart");
    checkArrayOf(d.chart.labels, "chart.labels");
    checkArrayOf(d.chart.series, "chart.series");
  }
  if (slug === "myth-vs-reality") {
    for (const side of ["mito", "realidad"]) {
      if (!isObject(d[side])) failData(`"${side}" must be an object`);
      checkKeys(d[side], ["statement", "support", "color"], side);
      if (d[side].statement === undefined) failData(`"${side}.statement" is required`);
      checkType(d[side].statement, ["string"], `${side}.statement`);
      checkType(d[side].support, ["string"], `${side}.support`);
      checkType(d[side].color, ["string"], `${side}.color`);
    }
  }
  if (slug === "pictogram") {
    if (!Number.isInteger(d.filled) || d.filled < 0) failData(`"filled" must be a non-negative integer`);
    if (!Number.isInteger(d.total) || d.total < 1) failData(`"total" must be a positive integer`);
    if (d.filled > d.total) failData(`"filled" (${d.filled}) must not exceed "total" (${d.total})`);
    if (d.cols !== undefined && (!Number.isInteger(d.cols) || d.cols < 1)) failData(`"cols" must be a positive integer`);
  }
  if (slug === "poll") {
    checkNonEmpty(d.options, "options").forEach((opt, i) => {
      const where = `options[${i}]`;
      checkRow(opt, ["label", "pct", "color"], where);
      checkType(opt.label, ["string"], `${where}.label`);
      checkType(opt.color, ["string"], `${where}.color`);
      if (typeof opt.pct !== "number" || opt.pct < 0 || opt.pct > 100) failData(`"${where}.pct" must be a number between 0 and 100`);
    });
  }
  if (slug === "quadrant") {
    if (!isObject(d.data)) failData(`"data" must be an object`);
    checkKeys(d.data, ["items", "xAxis", "yAxis"], "data");
    checkNonEmpty(d.data.items, "data.items").forEach((item, i) => {
      const where = `data.items[${i}]`;
      checkRow(item, ["name", "x", "y", "size", "src", "hideLabel"], where);
      checkType(item.name, ["string"], `${where}.name`);
      if (typeof item.x !== "number" || typeof item.y !== "number") failData(`"${where}" needs numeric x and y`);
      checkType(item.size, ["number"], `${where}.size`);
      checkType(item.src, ["string"], `${where}.src`);
      checkType(item.hideLabel, ["boolean"], `${where}.hideLabel`);
    });
    if (d.data.xAxis !== undefined) {
      if (!isObject(d.data.xAxis)) failData(`"data.xAxis" must be an object`);
      checkKeys(d.data.xAxis, ["left", "right", "min", "max"], "data.xAxis");
    }
    if (d.data.yAxis !== undefined) {
      if (!isObject(d.data.yAxis)) failData(`"data.yAxis" must be an object`);
      checkKeys(d.data.yAxis, ["top", "bottom", "min", "max"], "data.yAxis");
    }
  }
  if (slug === "ranking") {
    checkNonEmpty(d.rows, "rows").forEach((row, i) => {
      const where = `rows[${i}]`;
      checkRow(row, ["name", "value"], where);
      checkType(row.name, ["string"], `${where}.name`);
      checkType(row.value, ["string", "number"], `${where}.value`);
    });
  }
  if (slug === "table") {
    const headers = checkNonEmpty(d.headers, "headers");
    headers.forEach((header, i) => checkType(header, ["string"], `headers[${i}]`));
    checkNonEmpty(d.rows, "rows").forEach((row, i) => {
      const cells = checkArrayOf(row, `rows[${i}]`);
      if (cells.length !== headers.length) failData(`"rows[${i}]" must have one cell per header (${headers.length})`);
      cells.forEach((cell, j) => checkType(cell, ["string", "number"], `rows[${i}][${j}]`));
    });
  }
  if (slug === "tierlist") {
    checkNonEmpty(d.rows, "rows").forEach((row, i) => {
      const where = `rows[${i}]`;
      checkRow(row, ["tier", "color", "tiles"], where);
      checkType(row.tier, ["string", "number"], `${where}.tier`);
      checkType(row.color, ["string"], `${where}.color`);
      checkArrayOf(row.tiles, `${where}.tiles`).forEach((tile, j) => {
        const at = `${where}.tiles[${j}]`;
        checkRow(tile, ["text", "src"], at);
        if (tile.text === undefined && tile.src === undefined) failData(`"${at}" needs text or src`);
        checkType(tile.text, ["string"], `${at}.text`);
        checkType(tile.src, ["string"], `${at}.src`);
      });
    });
  }
  if (slug === "timeline") {
    checkNonEmpty(d.items, "items").forEach((item, i) => {
      const where = `items[${i}]`;
      checkRow(item, ["date", "title", "text", "color"], where);
      checkType(item.date, ["string", "number"], `${where}.date`);
      checkType(item.title, ["string"], `${where}.title`);
      checkType(item.text, ["string"], `${where}.text`);
      checkType(item.color, ["string"], `${where}.color`);
    });
  }
}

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
    if (postData.lang !== undefined && typeof postData.lang !== "string") {
      console.error(`png port: lang must be a string (e.g. "en", "es", "pt-BR")`);
      process.exit(1);
    }
    if (postData.deltaTone !== undefined && postData.deltaTone !== "up" && postData.deltaTone !== "down") {
      console.error(`png port: deltaTone must be "up" or "down"`);
      process.exit(1);
    }
    validateData(basename(input, ".html"), postData);
  }
}

// Templates carry their own canvas size; flags only override it.
const TEMPLATE_CANVAS = { map: [768, 1152], quadrant: [1024, 1024], "open-graph": [1200, 630] };
const canvas = templateMode ? (TEMPLATE_CANVAS[basename(input, ".html")] || [WIDTH, HEIGHT]) : [1280, 720];
const width = Number(flag("--width", String(canvas[0])));
const height = Number(flag("--height", String(canvas[1])));
const scale = Number(flag("--scale", templateMode && basename(input, ".html") === "open-graph" ? "1" : "2"));
if (!Number.isInteger(width) || width <= 0) { console.error(`png port: --width must be a positive integer (got "${flag("--width", "")}")`); process.exit(1); }
if (!Number.isInteger(height) || height <= 0) { console.error(`png port: --height must be a positive integer (got "${flag("--height", "")}")`); process.exit(1); }
if (!Number.isFinite(scale) || scale <= 0) { console.error(`png port: --scale must be a positive number (got "${flag("--scale", "")}")`); process.exit(1); }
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
  "/opt/homebrew/bin/chromium",
  "/opt/homebrew/bin/google-chrome",
  "/usr/local/bin/chromium",
  "/usr/local/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].filter(Boolean);
for (const dir of (process.env.PATH ?? "").split(delimiter)) {
  chromiumCandidates.push(join(dir, "chromium"), join(dir, "google-chrome"));
}
const chromiumPath = chromiumCandidates.find((path) => existsSync(path)) || "/usr/bin/chromium";
let browser;
try {
  browser = await chromium.launch({
    executablePath: chromiumPath,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--allow-file-access-from-files"],
  });
} catch (error) {
  console.error(`png port: cannot launch Chromium at ${chromiumPath} (${error.message.split("\n")[0]}). Install Chrome or Chromium, or set CHROMIUM_PATH.`);
  process.exit(1);
}

let failed = false;
try {
  for (const theme of themes) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: scale,
      reducedMotion: "reduce",
    });
    // A template script error must fail the export, never ship a partial PNG.
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().includes("favicon")) pageErrors.push(message.text());
    });
    // Pass the theme by URL so templates can set it before their own
    // scripts run (ambient shaders capture theme tokens at init).
    // --data is injected the same way, before any template script.
    if (postData !== undefined) {
      const dataDir = dataFlag && dataFlag !== "-" && !dataFlag.trim().startsWith("{")
        ? pathToFileURL(resolve(process.cwd(), dirname(dataFlag)) + "/").href
        : "";
      await page.addInitScript(({ data, base }) => {
        window.POST_DATA = data;
        window.POST_DATA_BASE_URL = base;
        if (typeof data?.lang === "string") {
          // At new-document time documentElement may not exist yet.
          const applyLang = () => { if (document.documentElement) document.documentElement.lang = data.lang; };
          applyLang();
          document.addEventListener("DOMContentLoaded", applyLang, { once: true });
          new MutationObserver((_, observer) => { applyLang(); observer.disconnect(); }).observe(document, { childList: true });
        }
      }, { data: postData, base: dataDir });
    }
    const target = pathToFileURL(input);
    if (templateMode) target.searchParams.set("theme", theme);
    await page.goto(target.href, { waitUntil: "networkidle" });
    await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);

    let box = null;
    if (templateMode) {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForSelector(selector, { state: "visible" });
      // Charts/cards paint async (peer autoload + ResizeObserver):
      // when a chart or code block is present, wait for its output.
      if (await page.locator(`${selector} .chart-card-canvas, ${selector} .chart-canvas`).count()) {
        await page.waitForSelector(`${selector} svg`, { timeout: 3000 }).catch(() => pageErrors.push("chart did not render (check preset and data shape)"));
      }
      if (await page.locator(`${selector} .code-block code`).count()) {
        await page.waitForSelector(`${selector} .code-block .token`, { timeout: 3000 }).catch(() => pageErrors.push("code did not highlight (check the language id)"));
      }
      if (basename(input, ".html") === "diagram") {
        await page.waitForSelector(`${selector} svg`, { timeout: 3000 }).catch(() => pageErrors.push("diagram did not render (check the Mermaid source)"));
      }
      await page.waitForTimeout(600);

      box = await page.locator(selector).boundingBox();
      if (!box || Math.abs(box.width - width) > 1 || Math.abs(box.height - height) > 1) {
        console.warn(
          `png port: warning: ${selector} is ${box ? `${box.width}x${box.height}` : "missing"}, expected ${width}x${height}`,
        );
      }
    }

    if (pageErrors.length) {
      console.error(`png port: ${theme} page failed, no PNG written: ${[...new Set(pageErrors)].join(" | ")}`);
      failed = true;
      await page.close();
      break;
    }

    const output = withTheme(outputFlag ? resolve(process.cwd(), outputFlag) : defaultOutput, theme);
    mkdirSync(dirname(output), { recursive: true });

    if (templateMode) {
      await page.locator(selector).screenshot({ path: output });
    } else {
      await page.screenshot({ path: output, fullPage });
    }
    const sizeLabel = box ? `${Math.round(box.width * scale)}x${Math.round(box.height * scale)}` : `${width * scale}x${height * scale}`;
    console.log(`png port: ${output} (${sizeLabel}, ${theme})`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (failed) process.exit(1);
