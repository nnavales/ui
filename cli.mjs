#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
const PNG_DIR = resolve(ROOT, "ports/png");
const EXAMPLES_DIR = resolve(PNG_DIR, "examples");
const [command, ...args] = process.argv.slice(2);

const usage = `Usage: ui <command> [options]

Commands:
  png   Render a PNG post template (see docs/PNG.md)
  pdf   Render a PDF document (see docs/PDF.md)`;

const pngUsage = `Usage: ui png <command> [options]

Commands:
  list                        List available templates
  create <template> [--out <file.json>] [--force]
                              Print (or write) the example data file for a template
  (export)                    Render with --data <file.json> (or inline JSON, or - for stdin)
                              [--template <name>] [--out <file.png>] [--theme dark|light|both]
                              [--scale N] [--width N --height N] [--input <file.html>] [--selector <css>]`;

const pdfUsage = `Usage: ui pdf <command> [options]
  create [--out <file.json>] [--force]
                              Print (or write) the example data file
  (export)                    Render with --data <doc.json> (or positional doc.json|page.html,
                              or --input <doc.json|page.html>) [--out <file.pdf>] [--html]

The PDF always renders in light mode; the web copy starts light and
toggles themes on screen. A Chromium binary is auto-detected in
common locations; set CHROMIUM_PATH to override.`;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function listTemplates() {
  return readdirSync(PNG_DIR)
    .filter((name) => name.endsWith(".html"))
    .map((name) => name.slice(0, -".html".length))
    .sort();
}

const DESCRIPTIONS = {
  agenda: "Weekly agenda grid",
  "breaking-news": "Breaking news headline",
  chart: "Any chart preset",
  code: "Code snippet",
  diagram: "Box-and-arrow diagram",
  "fact-check": "Fact-check verdict",
  hemicycle: "Parliament seat semicircle",
  kpi: "Big number / milestone",
  map: "Argentina choropleth by province",
  "market-quote": "Price, variation and line chart",
  "myth-vs-reality": "Myth vs. reality columns",
  "open-graph": "Social card (Open Graph)",
  pictogram: "People pictogram / unit chart",
  poll: "Poll results bars",
  quadrant: "2x2 quadrant chart",
  quote: "Quote / testimony",
  ranking: "Ranked list, big numbers",
  table: "Comparison table",
  "thread-cover": "Thread cover headline",
  tierlist: "Tier list tiles",
  timeline: "Horizontal timeline",
};

function pngList() {
  for (const slug of listTemplates()) {
    const desc = DESCRIPTIONS[slug];
    console.log(desc ? `${slug}  ${desc}` : slug);
  }
}

function pngCreate(createArgs) {
  let out;
  let force = false;
  const rest = [];
  for (let i = 0; i < createArgs.length; i += 1) {
    if (createArgs[i] === "--out") out = createArgs[++i];
    else if (createArgs[i].startsWith("--out=")) out = createArgs[i].slice("--out=".length);
    else if (createArgs[i] === "--force") force = true;
    else rest.push(createArgs[i]);
  }
  if (createArgs.some((arg) => arg === "--out" || arg.startsWith("--out=")) && !out) fail("ui png create: --out needs a file path");
  const slug = rest[0];
  if (!slug) fail(`ui png create: missing template name\n\n${pngUsage}`);
  if (rest.length > 1) fail(`ui png create: unexpected argument "${rest[1]}"`);
  if (!listTemplates().includes(slug) && !existsSync(resolve(EXAMPLES_DIR, `${slug}.json`))) {
    fail(`ui png create: unknown template "${slug}"\nAvailable: ${listTemplates().join(", ")}`);
  }
  const source = resolve(EXAMPLES_DIR, `${slug}.json`);
  if (!existsSync(source)) fail(`ui png create: no example data for "${slug}"`);
  const content = readFileSync(source, "utf8");
  if (!out) {
    process.stdout.write(content);
    return;
  }
  const dest = resolve(process.cwd(), out);
  if (existsSync(dest) && !force) fail(`ui png create: ${dest} already exists (use --force to overwrite)`);
  writeFileSync(dest, content);
  console.log(`created ${dest}`);
}

function pdfCreate(createArgs) {
  let out;
  let force = false;
  const rest = [];
  for (let i = 0; i < createArgs.length; i += 1) {
    if (createArgs[i] === "--out") out = createArgs[++i];
    else if (createArgs[i].startsWith("--out=")) out = createArgs[i].slice("--out=".length);
    else if (createArgs[i] === "--force") force = true;
    else rest.push(createArgs[i]);
  }
  if (createArgs.some((arg) => arg === "--out" || arg.startsWith("--out=")) && !out) fail("ui pdf create: --out needs a file path");
  if (rest.length) fail(`ui pdf create: unexpected argument "${rest[0]}"`);
  const content = readFileSync(resolve(ROOT, "ports/pdf/template.json"), "utf8");
  if (!out) {
    process.stdout.write(content);
    return;
  }
  const dest = resolve(process.cwd(), out);
  if (existsSync(dest) && !force) fail(`${dest} already exists (use --force to overwrite)`);
  writeFileSync(dest, content);
  console.log(`created ${dest}`);
}

if (!command || command === "--help" || command === "-h") {
  console.log(usage);
  process.exit(command ? 0 : 1);
}
if (command === "png") {
  const [sub, ...subArgs] = args;
  if (sub === "list") {
    if (subArgs.length) fail(`ui png list: unexpected argument "${subArgs[0]}"`);
    pngList();
    process.exit(0);
  }
  if (sub === "init") fail(`ui png init: use "ui png create" instead`);
  if (sub === "create") {
    pngCreate(subArgs);
    process.exit(0);
  }
  if (!sub || sub === "--help" || sub === "-h") {
    console.log(pngUsage);
    process.exit(sub ? 0 : 1);
  }
  const pngRequire = createRequire(import.meta.url);
  try {
    pngRequire.resolve("playwright-core");
  } catch {
    fail("ui png: playwright-core is missing. Reinstall ui-library with its dependencies.");
  }
  const result = spawnSync(process.execPath, [resolve(PNG_DIR, "export.mjs"), ...args], { stdio: "inherit" });
  process.exit(result.status ?? 1);
}
if (command === "pdf") {
  if (!args.length || args[0] === "--help" || args[0] === "-h") {
    console.log(pdfUsage);
    process.exit(args.length ? 0 : 1);
  }
  if (args[0] === "init") fail(`ui pdf init: use "ui pdf create" instead`);
  if (args[0] === "create") {
    pdfCreate(args.slice(1));
    process.exit(0);
  }
  const require = createRequire(import.meta.url);
  try {
    require.resolve("playwright-core");
  } catch {
    fail("ui pdf: playwright-core is missing. Reinstall ui-library with its dependencies.");
  }
  const forwarded = args[0].startsWith("-") ? args : ["--input", ...args];
  const result = spawnSync(process.execPath, [resolve(ROOT, "ports/pdf/export.mjs"), ...forwarded], { stdio: "inherit" });
  process.exit(result.status ?? 1);
}
console.error(`ui: unknown command "${command}"\n\n${usage}`);
process.exit(1);
