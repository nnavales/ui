#!/usr/bin/env node
// Generated ESM distribution. Plain JS sources are copied verbatim; migrated
// .ts files are compiled by TypeScript. Only declared public specifiers are
// rewritten after the directory move; no source module is parsed here.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(ROOT, "src");
const OUT = resolve(ROOT, "dist/esm");
const fail = (message) => {
  console.error(`build-esm: ${message}`);
  process.exit(1);
};

const walk = (dir) => {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else out.push(full);
    }
  }
  return out.sort();
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const compile = spawnSync(
  process.execPath,
  [resolve(ROOT, "node_modules/typescript/bin/tsc"), "--noEmit", "false", "--outDir", OUT, "--rootDir", SRC],
  { cwd: ROOT, encoding: "utf8" },
);
if (compile.status !== 0) fail((compile.stdout + compile.stderr).trim());

let copied = 0;
for (const file of walk(SRC)) {
  if (!file.endsWith(".js")) continue;
  const rel = file.slice(SRC.length + 1);
  const target = join(OUT, rel);
  mkdirSync(dirname(target), { recursive: true });
  const text = readFileSync(file, "utf8")
    .replaceAll('from "../vendor/', 'from "../../vendor/')
    .replaceAll('import "../vendor/', 'import "../../vendor/');
  writeFileSync(target, text, "utf8");
  copied += 1;
}

const entry = resolve(OUT, "index.js");
if (!existsSync(entry)) fail("no ESM entry generated");
let entryText = readFileSync(entry, "utf8");
const rewrittenEntry = entryText
  .replaceAll('from "../vendor/', 'from "../../vendor/')
  .replaceAll('import "../vendor/', 'import "../../vendor/');
if (rewrittenEntry !== entryText) writeFileSync(entry, rewrittenEntry, "utf8");
entryText = rewrittenEntry;
if (entryText.includes('from "../vendor/') || entryText.includes('import "../vendor/')) {
  fail("vendor specifiers were not rewritten");
}
if (!/^import\s/m.test(entryText)) fail("generated entry is not an ES module");
console.log(`build-esm: wrote dist/esm (${copied} copied JS files, compiled TS sources)`);
