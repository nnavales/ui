#!/usr/bin/env node
// Generated vendor artifacts. Canonical third-party sources live in vendor/
// and are never edited. Both outputs are byte-deterministic.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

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

// ECharts is bundled from its modular sources with only the chart types and
// components Chart actually paints. The full prebuilt file stays in vendor/
// as the canonical reference; the generated copy is what consumers load.
await build({
  entryPoints: [resolve(ROOT, "system/scripts/echarts-entry.js")],
  outfile: resolve(ROOT, "system/dist/echarts.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2022",
  alias: {
    zrender: resolve(ROOT, "vendor/zrender"),
    tslib: resolve(ROOT, "vendor/tslib/tslib.es6.js"),
  },
  logLevel: "warning",
});
write("system/dist/echarts.js", read("system/dist/echarts.js") + "\n");

// Pele renders every Mermaid diagram definition in the design system. The
// lazy ESM build ships beside the global one so consumers can load only
// the diagram types they use; the component imports it directly.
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
