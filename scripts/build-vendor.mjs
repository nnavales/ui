#!/usr/bin/env node
// Generated vendor artifacts. Canonical third-party sources live in vendor/
// and are never edited. Both outputs are byte-deterministic.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");
const write = (rel, text) => writeFileSync(resolve(ROOT, rel), text, "utf8");

// Keep the load order declared by the public ESM entry.
const prismFiles = JSON.parse(read("vendor/prism/load-order.json"));
if (prismFiles.length < 20) {
  console.error(`build-vendor: expected the curated Prism set, found ${prismFiles.length}`);
  process.exit(1);
}
const prism = prismFiles.map((name) => read(`vendor/prism/prism-${name}.min.js`)).join("\n;\n") + "\n";
write("dist/prism.js", prism);

// ECharts is a single canonical file; the generated copy keeps the trailing newline.
copyFileSync(resolve(ROOT, "vendor/echarts/echarts.min.js"), resolve(ROOT, "dist/echarts.js"));
write("dist/echarts.js", read("dist/echarts.js") + "\n");

mkdirSync(resolve(ROOT, "dist/vendor/simplebar"), { recursive: true });
copyFileSync(
  resolve(ROOT, "vendor/simplebar/simplebar.min.js"),
  resolve(ROOT, "dist/vendor/simplebar/simplebar.min.js"),
);

console.log(
  `build-vendor: wrote dist/prism.js (${prism.length} bytes, ${prismFiles.length} sources), dist/echarts.js and dist/vendor/simplebar`,
);
