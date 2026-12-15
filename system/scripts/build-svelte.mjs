#!/usr/bin/env node
// Packages the Svelte wrappers in ports/svelte/src into ports/svelte/dist
// with @sveltejs/package. Its d.ts generation (svelte2tsx) does not
// support the repo's TypeScript 7, so the build links the pinned
// typescript5 alias next to svelte2tsx and @sveltejs/package, letting
// them resolve TypeScript 5 while the rest of the repo uses 7.
import { existsSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(ROOT, "ports/svelte/dist");
const TS5 = resolve(ROOT, "node_modules/typescript5");

if (!existsSync(resolve(TS5, "package.json"))) {
  console.error("build-svelte: node_modules/typescript5 missing; run npm install first");
  process.exit(1);
}

for (const linkDir of [
  resolve(ROOT, "node_modules/svelte2tsx/node_modules"),
  resolve(ROOT, "node_modules/@sveltejs/package/node_modules"),
]) {
  mkdirSync(linkDir, { recursive: true });
  const link = resolve(linkDir, "typescript");
  if (!existsSync(link)) {
    const target = relative(linkDir, TS5);
    symlinkSync(target.startsWith(".") ? target : `./${target}`, link, "junction");
  }
}

rmSync(OUT, { recursive: true, force: true });

const compile = spawnSync(
  process.execPath,
  [
    resolve(ROOT, "node_modules/@sveltejs/package/src/cli.js"),
    "--input",
    resolve(ROOT, "ports/svelte/src"),
    "--output",
    OUT,
  ],
  { cwd: ROOT, encoding: "utf8" },
);

if (compile.status !== 0) {
  console.error(`build-svelte: ${compile.stdout}${compile.stderr}`.trim());
  process.exit(1);
}
console.log("build-svelte: wrote ports/svelte/dist");
