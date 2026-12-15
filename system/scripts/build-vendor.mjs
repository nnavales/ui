#!/usr/bin/env node
// Generated vendor artifacts. Canonical third-party sources live in vendor/
// and are never edited. Both outputs are byte-deterministic.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from "node:fs";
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

// ECharts ships as the vendored prebuilt. The modular bundle measured the
// same size (338 KB gzip vs 335 KB) because Chart paints almost every
// series type and core plus ZRender dominates the weight. Keeping 8.5 MB
// of modular sources in the repo for no saving is not worth it, so the
// entry and sources were removed and the prebuilt is copied verbatim.
copyFileSync(resolve(ROOT, "vendor/echarts/echarts.min.js"), resolve(ROOT, "system/dist/echarts.js"));
write("system/dist/echarts.js", read("system/dist/echarts.js") + "\n");

// Pele renders every Mermaid diagram definition in the design system. The
// lazy ESM build ships the entry and chunks; the full global build is not
// shipped because the component imports the lazy entry directly and each
// diagram type loads on demand.
mkdirSync(resolve(ROOT, "system/dist/pele-esm"), { recursive: true });
copyFileSync(resolve(ROOT, "vendor/pele-esm/lazy.js"), resolve(ROOT, "system/dist/pele-esm/lazy.js"));
write("system/dist/pele-esm/lazy.js", read("system/dist/pele-esm/lazy.js") + "\n");
copyFileSync(resolve(ROOT, "vendor/pele-esm/core.js"), resolve(ROOT, "system/dist/pele-esm/core.js"));
write("system/dist/pele-esm/core.js", read("system/dist/pele-esm/core.js") + "\n");
{
  const chunksSrc = resolve(ROOT, "vendor/pele-esm/chunks");
  const chunksOut = resolve(ROOT, "system/dist/pele-esm/chunks");
  mkdirSync(chunksOut, { recursive: true });
  for (const name of readdirSync(chunksSrc)) {
    copyFileSync(resolve(chunksSrc, name), resolve(chunksOut, name));
  }
}
// The web port loads peers as classic scripts from its own public directory;
// as ES imports Vite would tree-shake them and the peer globals would be lost.
copyTo("system/dist/prism.js", "ports/web/public/prism.js");
copyTo("system/dist/echarts.js", "ports/web/public/echarts.js");
copyTo("system/dist/prism.js", "ports/docs/public/prism.js");
copyTo("system/dist/echarts.js", "ports/docs/public/echarts.js");

console.log(
  `build-vendor: wrote system/dist/prism.js (${prism.length} bytes, ${prismFiles.length} sources), system/dist/echarts.js and system/dist/pele-esm/`,
);
