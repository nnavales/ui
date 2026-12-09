#!/usr/bin/env node
// Design-system contract checks. Fails on broken var references, sizes that
// bypass the single scale, missing context presets, and unreadable text pairs.
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");

const errors = [];
const warnings = [];
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

// --- collect CSS sources -------------------------------------------------
const cssFiles = ["src/styles/tokens.css", "src/styles/scales.css", "src/styles/themes.css",
  "src/styles/print.css", "src/styles/base.css", "src/styles/utilities.css", "src/styles/fonts.css"];
const walk = (dir) => {
  for (const entry of readdirSync(resolve(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(rel);
    else if (entry.name.endsWith(".css")) cssFiles.push(rel);
  }
};
walk("src/components");
walk("vendor");

const sources = cssFiles.map((rel) => ({ rel, text: read(rel) }));
const declarations = (css) => {
  const out = {};
  for (const match of css.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);\s*$/gm)) {
    out[match[1]] = match[2].trim();
  }
  return out;
};

const base = declarations(read("src/styles/tokens.css"));
const themesCss = read("src/styles/themes.css");
const themeBlocks = [...themesCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
  name: match[1].includes('data-theme="light"') ? "light" : "dark",
  values: declarations(match[2]),
}));

// --- 1. the scale itself -------------------------------------------------
if (!base["--u"]) fail("missing --u: there is no single scale");
else if (!/^(calc\(var\(--u\)|\d)/.test(base["--u"]) && !base["--u"].endsWith("rem")) {
  fail(`--u must be a length, got: ${base["--u"]}`);
}

// Tokens allowed to keep literal values: fonts, ratios, motion, layers,
// viewport envelopes and hairlines are not part of the component scale.
const LITERAL_ALLOW = new Set([
  "--font-sans", "--font-mono", "--font-normal", "--font-medium", "--font-semibold",
  "--page-width", "--page-width-xs", "--page-width-sm", "--page-width-md",
  "--page-width-lg", "--page-width-xl", "--page-width-2xl", "--page-width-full",
  "--leading-tight", "--leading-normal", "--tracking-tight", "--tracking-wide",
  "--border-width", "--radius-full",
  "--duration-fast", "--duration-normal", "--duration-slow",
  "--ease-out", "--z-base", "--z-sticky", "--z-floating",
  "--z-dialog", "--z-toast",
]);
for (const [name, value] of Object.entries(base)) {
  if (name === "--u") continue;
  if (LITERAL_ALLOW.has(name)) continue;
  if (!value.includes("calc(var(--u)") && value !== "var(--control-height-md)") {
    fail(`${name} bypasses the scale: "${value}"`);
  }
}

// --- 2. var references resolve ------------------------------------------
const declared = new Set();
for (const { text } of sources) {
  for (const match of text.matchAll(/(--[a-z0-9-]+)\s*:/g)) declared.add(match[1]);
}
for (const { rel, text } of sources) {
  for (const match of text.matchAll(/var\(\s*(--[a-z0-9-]+)\s*([,)])/g)) {
    const name = match[1];
    // A fallback value makes an undeclared variable intentional (consumer hook).
    if (!declared.has(name) && match[2] !== ",") fail(`${rel}: unresolved var(${name})`);
  }
}

// --- 3. context presets --------------------------------------------------
const scales = read("src/styles/scales.css");
for (const context of ['data-density="compact"', 'data-input="touch"']) {
  if (!scales.includes(context)) fail(`missing context preset: [${context}]`);
}
const printCss = read("src/styles/print.css");
if (!printCss.includes("@page")) fail("print.css has no @page rule");
if (!printCss.includes("break-inside")) fail("print.css has no page-break rules");

// --- 4. control tokens ---------------------------------------------------
for (const name of ["--control-height", "--control-box", "--icon-size"]) {
  if (!base[name]) fail(`missing control token: ${name}`);
}

// --- 5. remaining raw px in components ----------------------------------
const HAIRLINES = new Set([0, 0.5, 1, 1.5, 999]);
const SKIP_VARS = new Set();
let rawPx = 0;
for (const { rel, text } of sources) {
  if (!rel.startsWith("src/components/")) continue;
  text.split("\n").forEach((line, index) => {
    const trimmed = line.trim();
    if (/^@(media|container|supports|layer)\b/.test(trimmed)) return;
    if ([...SKIP_VARS].some((name) => trimmed.startsWith(`${name}:`))) return;
    for (const match of trimmed.matchAll(/(-?\d+(?:\.\d+)?)px\b/g)) {
      if (HAIRLINES.has(Math.abs(Number(match[1])))) continue;
      rawPx += 1;
      warn(`${rel}:${index + 1} literal ${match[0]} (not on the scale)`);
    }
  });
}

// --- 6. text contrast ----------------------------------------------------
const linear = (channel) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const channels = [0, 2, 4].map((offset) => linear(parseInt(full.slice(offset, offset + 2), 16)));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};
const ratio = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
const resolveColor = (name, theme) => {
  let value = theme[name] ?? base[name] ?? "";
  for (let i = 0; i < 4 && value.startsWith("var("); i += 1) {
    value = theme[value.slice(4, -1)] ?? base[value.slice(4, -1)] ?? "";
  }
  return /^#[0-9a-f]{3,8}$/i.test(value) ? value : null;
};
for (const [name, theme] of themeBlocks.map((block) => [block.name, block.values])) {
  for (const [fg, bg] of [["--foreground", "--bg"], ["--foreground", "--surface"],
    ["--muted-foreground", "--bg"], ["--muted-foreground", "--surface"]]) {
    const foreground = resolveColor(fg, theme);
    const background = resolveColor(bg, theme);
    if (!foreground || !background) continue;
    const value = ratio(foreground, background);
    if (value < 4.5) fail(`${name}: ${fg} on ${bg} is ${value.toFixed(2)}:1 (needs 4.5:1)`);
  }
}

// --- report --------------------------------------------------------------
if (warnings.length) {
  console.log(`validate-tokens: ${warnings.length} warning(s)`);
  warnings.forEach((message) => console.warn(`  ${message}`));
}
if (errors.length) {
  console.error(`validate-tokens: ${errors.length} error(s)`);
  errors.forEach((message) => console.error(`  ${message}`));
  process.exit(1);
}
console.log(
  `validate-tokens: ok (${Object.keys(base).length} tokens, ${themeBlocks.length} themes, ` +
  `${rawPx} literal px retained by design)`,
);
