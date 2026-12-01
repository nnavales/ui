#!/usr/bin/env node
// Inventory data-* usage across source, examples and the web port.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIRS = ["src", "examples", "ports/web"];
const SKIP = new Set(["node_modules", "dist", ".git", "vendor"]);
const SKIP_FILES = new Set([resolve(ROOT, "ports/web/public/prism.js")]);

const FOREIGN_NAMES = new Set(["data-manual", "data-simplebar", "data-line", "data-line-end"]);
const FOREIGN_PREFIXES = ["data-simplebar-", "data-zr-"];
const isForeign = (name) =>
  FOREIGN_NAMES.has(name) || FOREIGN_PREFIXES.some((prefix) => name.startsWith(prefix));

const ATTR = /(?<![\w-])data-[a-zA-Z0-9_-]+/g;
const CSS_ATTR = /\[data-[a-zA-Z0-9_-]+/g;
const TS_ATTR = /(?:hasAttribute|getAttribute|setAttribute|toggleAttribute|removeAttribute)\(\s*["'](data-[a-zA-Z0-9_-]+)["']/g;
const DATASET = /dataset\.([a-zA-Z_$][a-zA-Z0-9_$]*)/g;

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = resolve(dir, name);
    if (SKIP_FILES.has(path)) continue;
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(ts|css|js|mjs|html)$/.test(name)) files.push(path);
  }
};
for (const dir of DIRS) walk(resolve(ROOT, dir));

const rows = new Map();
const foreign = new Map();

const add = (name, kind, key) => {
  if (!name.startsWith("data-")) return;
  if (isForeign(name)) {
    foreign.set(name, (foreign.get(name) ?? 0) + 1);
    return;
  }
  const row = rows.get(name) ?? { css: 0, ts: 0, markup: 0, files: new Set() };
  row[kind] += 1;
  row.files.add(key);
  rows.set(name, row);
};

for (const file of files) {
  const source = readFileSync(file, "utf8");
  const ext = file.split(".").pop();
  const key = relative(ROOT, file).replace(/^src\/components\/([^/]+)\//, "$1/");
  const kind = ext === "css" ? "css" : ext === "ts" ? "ts" : "markup";

  if (kind === "css") {
    for (const match of source.matchAll(CSS_ATTR)) {
      const name = match[0].match(ATTR)?.[0] ?? match[0].slice(1);
      add(name, "css", key);
    }
    continue;
  }

  if (kind === "ts") {
    for (const match of source.matchAll(TS_ATTR)) add(match[1], "ts", key);
    for (const match of source.matchAll(DATASET)) {
      const name = `data-${match[1].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
      add(name, "ts", key);
    }
    // TS-generated markup is intentionally not counted as markup; semantic reads are counted as ts.
    continue;
  }

  for (const match of source.matchAll(ATTR)) add(match[0], "markup", key);
}

for (const [name, row] of [...rows].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(
    `${name.padEnd(28)} css=${String(row.css).padStart(3)} ts=${String(row.ts).padStart(3)} ` +
    `markup=${String(row.markup).padStart(3)} files=${row.files.size}`,
  );
}
console.log(`\n${rows.size} distinct data-* names`);

if (foreign.size) {
  console.log("\nForeign attributes (not counted):");
  for (const [name, count] of [...foreign].sort(([a], [b]) => a.localeCompare(b))) {
    console.log(`${name.padEnd(28)} occurrences=${count}`);
  }
}
