#!/usr/bin/env node
// Generated ESM distribution. Plain JS sources are copied verbatim; migrated
// .ts files are compiled by TypeScript. Only declared public specifiers are
// rewritten after the directory move; no source module is parsed here.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = resolve(ROOT, "src");
const OUT = resolve(ROOT, "system/dist/esm");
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
  [resolve(ROOT, "node_modules/typescript/bin/tsc"), "--noEmit", "false", "--declaration", "--outDir", OUT, "--rootDir", SRC],
  { cwd: ROOT, encoding: "utf8" },
);
if (compile.status !== 0) fail((compile.stdout + compile.stderr).trim());

// classic.ts is the esbuild entry for the IIFE bundle only. Its compiled ESM
// twin has no consumer and would ship a second path to the same public API.
for (const name of ["classic.js", "classic.d.ts"]) {
  rmSync(join(OUT, name), { force: true });
}

let copied = 0;
for (const file of walk(SRC)) {
  if (!file.endsWith(".js")) continue;
  const rel = file.slice(SRC.length + 1);
  const target = join(OUT, rel);
  mkdirSync(dirname(target), { recursive: true });
  const text = readFileSync(file, "utf8")
    .replaceAll('from "../vendor/', 'from "../../../vendor/')
    .replaceAll('import "../vendor/', 'import "../../../vendor/');
  writeFileSync(target, text, "utf8");
  copied += 1;
}

const entry = resolve(OUT, "index.js");
if (!existsSync(entry)) fail("no ESM entry generated");
// Compiled modules land in system/dist/esm; the canonical vendor files stay
// at the repository root, three levels up.
for (const file of walk(OUT).filter((f) => f.endsWith(".js"))) {
  const text = readFileSync(file, "utf8");
  // Static vendor imports sit two levels up in src/ and three in dist/esm.
  // Dynamic imports in components sit one level deeper in both trees, so
  // they need one extra ../ after the move.
  const rewritten = text
    .replaceAll('from "../vendor/', 'from "../../../vendor/')
    .replaceAll('import "../vendor/', 'import "../../../vendor/')
    .replaceAll('import("../../../vendor/', 'import("../../../../../vendor/')
    .replaceAll("import('../../../vendor/", "import('../../../../../vendor/");
  if (rewritten !== text) writeFileSync(file, rewritten, "utf8");
}
let entryText = readFileSync(entry, "utf8");
if (entryText.includes('from "../vendor/') || entryText.includes('import "../vendor/')) {
  fail("vendor specifiers were not rewritten");
}
for (const file of walk(OUT).filter((f) => f.endsWith(".js"))) {
  for (const match of readFileSync(file, "utf8").matchAll(/from "\.\.\/\.\.\/\.\.\/vendor\/([^"]+)"/g)) {
    if (!existsSync(resolve(dirname(file), "../../../vendor", match[1]))) {
      fail(`missing vendor target: ${match[1]}`);
    }
  }
}
if (!/^import\s/m.test(entryText)) fail("generated entry is not an ES module");
console.log(`build-esm: wrote system/dist/esm (${copied} copied JS files, compiled TS sources)`);
