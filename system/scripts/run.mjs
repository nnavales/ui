#!/usr/bin/env node
// One entry point for the project commands. Internal steps are plain calls,
// so no command rebuilds the web port twice.
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const command = process.argv[2];

const run = (bin, args = []) => {
  const result = spawnSync(bin, args, { cwd: ROOT, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
};
const node = (script) => run(process.execPath, [resolve(ROOT, script)]);
const tsc = () => run(process.execPath, [
  resolve(ROOT, "node_modules/typescript/bin/tsc"), "--noEmit",
]);
const viteBuild = () => run(process.execPath, [
  resolve(ROOT, "node_modules/vite/bin/vite.js"), "build", "--config", "ports/web/vite.config.js",
]);

const validate = () => node("system/scripts/validate-tokens.mjs");
const typecheck = () => tsc();
const web = () => {
  node("system/scripts/build-vendor.mjs");
  viteBuild();
  node("ports/web/finalize.mjs");
};

if (command === "check") {
  validate();
  typecheck();
} else if (command === "build") {
  validate();
  typecheck();
  node("system/scripts/build-vendor.mjs");
  node("system/scripts/build-css.mjs");
  node("system/scripts/build-esm.mjs");
  node("system/scripts/build-js.mjs");
  viteBuild();
  node("ports/web/finalize.mjs");
  node("ports/web/check.mjs");
} else if (command === "export") {
  web();
  node("ports/pdf/export.mjs");
  node("ports/png/export.mjs");
} else {
  console.error("usage: node system/scripts/run.mjs <check|build|export>");
  process.exit(1);
}
