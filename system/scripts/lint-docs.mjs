#!/usr/bin/env node
// Docs dogfooding lint, adapted from the spec to this vanilla codebase:
// - ports/docs ships no CSS files of its own and no <style> blocks.
// - Docs code carries no style= attributes. Styling and layout come
//   from library classes and layout primitives only.
// - Every class used in docs markup must exist in the library CSS
//   bundle, so the docs cannot invent its own visual layer.
// The examples/ scan is report-only for now: the stories still carry
// inline styles from before this rule, tracked as existing debt.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DOCS = resolve(ROOT, "ports/docs");
const errors = [];

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = resolve(dir, entry.name);
    if (entry.name === "dist" || entry.name === "public") return [];
    return entry.isDirectory() ? walk(full) : [full];
  });

const cssFiles = walk(DOCS).filter((f) => f.endsWith(".css"));
for (const file of cssFiles) errors.push(`css file in docs: ${relative(ROOT, file)}`);

const indexHtml = readFileSync(resolve(DOCS, "index.html"), "utf8");
if (/<style[\s>]/i.test(indexHtml)) errors.push("ports/docs/index.html contains a <style> block");

const libraryCss = readFileSync(resolve(ROOT, "system/dist/ui-library.css"), "utf8");
const libraryClasses = new Set(
  [...libraryCss.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]),
);

// Classes the engines query as hooks (for example .command-input) have
// no CSS of their own but are part of the library's markup contract.
const walkAll = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = resolve(dir, entry.name);
    return entry.isDirectory() ? walkAll(full) : [full];
  });
for (const file of walkAll(resolve(ROOT, "src")).filter((f) => f.endsWith(".ts"))) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/["'`](\.[a-z][\w-]*)/g)) libraryClasses.add(match[1].slice(1));
}

const classTokensOf = (text) => {
  const tokens = new Set();
  for (const match of text.matchAll(/class="([^"]+)"/g)) {
    for (const token of match[1].split(/\s+/)) {
      if (token && !token.includes("${") && !/[?{}]/.test(token)) tokens.add(token);
    }
  }
  for (const match of text.matchAll(/classList\.(?:add|toggle)\(([^)]*)\)/g)) {
    for (const inner of match[1].matchAll(/"([^"]+)"/g)) tokens.add(inner[1]);
  }
  return tokens;
};

const sourceFiles = walk(resolve(DOCS, "src")).filter((f) => /\.(ts|tsx|js|mjs)$/.test(f));
for (const file of sourceFiles) {
  const text = readFileSync(file, "utf8");
  const rel = relative(ROOT, file);
  if (/<style[\s>]/i.test(text.replace(/<style>\$\{(?:uiCss|previewCss)\}/g, ""))) {
    errors.push(`${rel}: contains a <style> block`);
  }
  for (const match of text.matchAll(/\bstyle\s*=/g)) {
    errors.push(`${rel}: inline style attribute at offset ${match.index}`);
  }
  for (const token of classTokensOf(text)) {
    if (!libraryClasses.has(token)) errors.push(`${rel}: class "${token}" is not in the library CSS`);
  }
}

// Report-only: pre-existing inline styles in the story corpus.
const examplesDir = resolve(ROOT, "examples");
const storyStyleCount = walk(examplesDir)
  .filter((f) => f.endsWith(".stories.js"))
  .reduce((count, file) => count + (readFileSync(file, "utf8").match(/style=/g)?.length ?? 0), 0);
console.log(`lint-docs: examples/ carries ${storyStyleCount} legacy inline style= attributes (report only)`);

if (errors.length) {
  console.error(`lint-docs: ${errors.length} error(s)`);
  for (const error of [...new Set(errors)].slice(0, 30)) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`lint-docs: ok (${sourceFiles.length} docs source files, library classes only)`);
