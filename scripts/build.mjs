/* Optional zero-dependency build: flat CSS and concatenated JS bundles.
   The source files remain canonical; these artifacts are for consumers that
   want fewer requests. Usage: node scripts/build.mjs */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

/* CSS: inline @import recursively, keeping source order. */
const seen = new Set();
const flattenCss = (file) => {
    const full = path.resolve(ROOT, file);
    if (seen.has(full)) return "";
    seen.add(full);
    return fs.readFileSync(full, "utf8").replace(/@import\s+"([^"]+)";/g, (_, spec) =>
        flattenCss(path.relative(ROOT, path.resolve(path.dirname(full), spec))));
};

// Output lives in styles/ so relative font URLs (./fonts/*) keep resolving.
const css = flattenCss("index.css");
fs.writeFileSync(path.join(ROOT, "styles/bundle.css"), css);

/* JS: the root preview lists the canonical script order in one place. */
const scripts = [...read("index.html").matchAll(/<script src="\.\/(components\/[^"]+\.js)"><\/script>/g)]
    .map((m) => m[1]);
const source = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

fs.mkdirSync(DIST, { recursive: true });
const core = scripts.filter((s) => !s.includes("/vendor/"));
fs.writeFileSync(path.join(DIST, "ui-library.js"), core.map(source).join("\n;\n") + "\n");

const prism = scripts.filter((s) => s.includes("/vendor/prism-"));
fs.writeFileSync(path.join(DIST, "prism.js"), prism.map(source).join("\n;\n") + "\n");

const echarts = scripts.filter((s) => s.includes("/vendor/echarts"));
fs.writeFileSync(path.join(DIST, "echarts.js"), echarts.map(source).join("\n;\n") + "\n");

for (const file of ["styles/bundle.css", "dist/ui-library.js", "dist/prism.js", "dist/echarts.js"]) {
    console.log(`${file.padEnd(24)} ${(fs.statSync(path.join(ROOT, file)).size / 1024).toFixed(0)} KB`);
}
