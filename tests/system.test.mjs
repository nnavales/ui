import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");

const walk = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = resolve(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

describe("system: package and artifacts", () => {
  it("package exports point at built files and only playwright-core ships as a dependency", () => {
    const pkg = JSON.parse(read("package.json"));
    // playwright-core drives the pdf CLI; the library itself imports nothing.
    assert.deepEqual(Object.keys(pkg.dependencies ?? {}), ["playwright-core"]);
    for (const target of [
      pkg.exports["."]["import"],
      pkg.exports["."]["style"],
      pkg.exports["./styles.css"],
      pkg.exports["./core.css"],
      pkg.exports["./pdf.css"],
      pkg.exports["./pdf.js"],
      pkg.exports["./bundle.js"],
      pkg.exports["./react"]["import"],
      pkg.exports["./react"]["types"],
    ]) {
      assert.ok(existsSync(resolve(ROOT, target)), `missing export target ${target}`);
    }
    assert.equal(pkg.exports["./pele.js"], undefined, "Pele global bundle must not ship as an export");
    assert.ok(existsSync(resolve(ROOT, "system/dist/pele-esm/lazy.js")), "missing Pele lazy entry");
    assert.ok(pkg.files.includes("system/dist/"));
    assert.ok(pkg.files.includes("ports/react/dist/"));
    assert.ok(pkg.scripts.test, "package.json must expose a test script");
  });

  it("dist CSS bundles contain the core components and core.css carries only the foundation", () => {
    const full = read("system/dist/ui-library.css");
    const core = read("system/dist/ui-library-core.css");
    for (const needle of [".btn", ".input", ".code-block", ".sidebar", ".mermaid"]) {
      assert.ok(full.includes(needle), `full CSS missing ${needle}`);
    }
    assert.ok(core.length < full.length, "core.css should be smaller than the full bundle");
    assert.ok(core.includes("--u:"), "core.css should carry the token foundation");
    assert.ok(!core.includes(".btn"), "core.css must not carry component styles");
  });

  it("pdf.css bundles only document components over the print layer", () => {
    const pdf = read("system/dist/ui-library-pdf.css");
    assert.ok(pdf.includes(".table-cell"), "pdf bundle missing table styles");
    assert.ok(pdf.includes(".pdf-cover-title"), "pdf bundle missing the cover utility");
    assert.ok(pdf.includes("@media print"), "pdf bundle missing the print layer");
    assert.ok(pdf.includes("--bg: #ffffff"), "pdf bundle does not force white paper");
    assert.ok(pdf.includes("page: cover"), "pdf bundle does not give the cover its marginless page");
    assert.ok(pdf.includes("font-variant-ligatures: none"), "pdf bundle does not disable ligatures for clean text extraction");
    assert.ok(pdf.includes("--text-xl: 48px"), "pdf bundle missing the 48px principal size");
    assert.ok(pdf.includes("--text-table: 15px"), "pdf bundle missing the 15px body size");
    assert.match(
      pdf,
      /\.badge,\s*\.card,\s*\.metric-card \{[^}]*border: calc\(var\(--u\) \* 0\.4\) solid var\(--border\)/,
      "pdf bundle does not draw bordered component outlines with real borders",
    );
    assert.match(
      pdf,
      /\.chart-card,\s*\.code-block \{[^}]*border: 0/,
      "pdf bundle keeps chart and code blocks contour-free",
    );
    for (const absent of [".modal {", ".sidebar {", ".toast {", ".command {"]) {
      assert.ok(!pdf.includes(absent), `pdf bundle must not carry ${absent}`);
    }
  });

  it("pdf.js bundles only the document runtime", () => {
    const pdf = read("system/dist/ui-library-pdf.js");
    const full = read("system/dist/ui-library.js");
    assert.ok(pdf.length < full.length, "pdf.js should be smaller than the full bundle");
    for (const needle of ["AmbientBackground", "Chart", "CodeBlock", "Doc", "Mermaid", "pdf-cover"]) {
      assert.ok(pdf.includes(needle), `pdf.js missing ${needle}`);
    }
    assert.ok(pdf.includes("./pele-esm/lazy.js"), "pdf.js must load Pele next to the bundle");
    assert.ok(!pdf.includes("../../../vendor/pele-esm/lazy.js"), "pdf.js leaks the source-tree Pele path");
  });

  it("every exported component name maps to a component directory", () => {
    const source = read("src/internal/exports.ts");
    const match = source.match(/export \{([^}]+)\};/);
    assert.ok(match, "exports.ts export list not found");
    const names = match[1].split(",").map((n) => n.trim()).filter(Boolean);
    const dirs = new Set(readdirSync(resolve(ROOT, "src/components"), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name));
    for (const name of names) {
      if (name === "resolveToken" || name === "ChartCatalog") continue;
      assert.ok(dirs.has(kebab(name)), `${name} has no src/components/${kebab(name)} directory`);
    }
  });

  it("every component directory ships at least one CSS file", () => {
    const root = resolve(ROOT, "src/components");
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name === "icon") continue; // internal icon registry, not a styled component
      const files = readdirSync(resolve(root, entry.name));
      assert.ok(files.some((f) => f.endsWith(".css")), `${entry.name} has no CSS file`);
    }
  });


});

describe("system: tokens and scales", () => {
  it("defines the single --u scale and the shared control heights", () => {
    const tokens = read("src/styles/tokens.css");
    assert.match(tokens, /--u:\s*0\.25rem/);
    assert.match(tokens, /--control-height-sm:\s*calc\(var\(--u\) \* 6\)/);
    assert.match(tokens, /--control-height-md:\s*calc\(var\(--u\) \* 7\)/);
    assert.match(tokens, /--control-height-lg:\s*calc\(var\(--u\) \* 8\.5\)/);
    assert.match(tokens, /--control-height:\s*var\(--control-height-md\)/);
    assert.match(tokens, /--page-width-xs:\s*480px/);
    assert.match(tokens, /--page-width-2xl:\s*1536px/);
    assert.match(tokens, /--page-width-full:\s*none/);
  });

  it("has no density or touch presets and no automatic coarse sizing", () => {
    const styles = ["src/styles/core.css", "src/styles/index.css", "src/styles/tokens.css", "src/styles/themes.css"]
      .map((f) => read(f))
      .join("\n");
    assert.doesNotMatch(styles, /data-density|data-input/, "no density or touch context presets remain");
    assert.doesNotMatch(styles, /pointer:\s*coarse/, "controls must not resize automatically on coarse pointers");
  });

  it("defines light and dark theme scopes", () => {
    const themes = read("src/styles/themes.css");
    assert.match(themes, /data-theme/);
    assert.match(themes, /:root/);
  });
});

