#!/usr/bin/env node
// Generated vendor artifacts. Canonical third-party sources live in vendor/
// and are never edited. Both outputs are byte-deterministic.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");
const write = (rel, text) => writeFileSync(resolve(ROOT, rel), text, "utf8");
const copyTo = (rel, destination) => {
  const path = resolve(ROOT, destination);
  mkdirSync(dirname(path), { recursive: true });
  copyFileSync(resolve(ROOT, rel), path);
};

// Keep the load order declared by the public ESM entry.
const prismFiles = JSON.parse(read("vendor/prism/load-order.json"));
if (prismFiles.length < 20) {
  console.error(`build-vendor: expected the curated Prism set, found ${prismFiles.length}`);
  process.exit(1);
}
const prism = prismFiles.map((name) => read(`vendor/prism/prism-${name}.min.js`)).join("\n;\n") + "\n";
write("system/dist/prism.js", prism);

// ECharts is a single canonical file; the generated copy keeps the trailing newline.
copyFileSync(resolve(ROOT, "vendor/echarts/echarts.min.js"), resolve(ROOT, "system/dist/echarts.js"));
write("system/dist/echarts.js", read("system/dist/echarts.js") + "\n");

// Pele renders every Mermaid diagram definition in the design system. It is
// a single canonical global build, like the ECharts copy above.
copyFileSync(resolve(ROOT, "vendor/pele/pele.global.js"), resolve(ROOT, "system/dist/pele.js"));
write("system/dist/pele.js", read("system/dist/pele.js") + "\n");

// The web port loads peers as classic scripts from its own public directory;
// as ES imports Vite would tree-shake them and the peer globals would be lost.
copyTo("system/dist/prism.js", "ports/web/public/prism.js");
copyTo("system/dist/echarts.js", "ports/web/public/echarts.js");
copyTo("system/dist/pele.js", "ports/web/public/pele.js");

console.log(
  `build-vendor: wrote system/dist/prism.js (${prism.length} bytes, ${prismFiles.length} sources), system/dist/echarts.js and system/dist/pele.js`,
);
