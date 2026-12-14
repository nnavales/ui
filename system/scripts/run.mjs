#!/usr/bin/env node
// One entry point for the project commands.
// `dist` builds only publishable artifacts; `build` and `export` also verify.
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const command = process.argv[2];

const run = (bin, args = []) => {
  const result = spawnSync(bin, args, { cwd: ROOT, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
};
const node = (script, args = []) => run(process.execPath, [resolve(ROOT, script), ...args]);
const tsc = () => run(process.execPath, [
  resolve(ROOT, "node_modules/typescript/bin/tsc"), "--noEmit",
]);
const viteBuild = () => run(process.execPath, [
  resolve(ROOT, "node_modules/vite/bin/vite.js"), "build", "--config", "ports/web/vite.config.js",
]);

const validate = () => node("system/scripts/validate-tokens.mjs");
const checkLocale = () => node("system/scripts/check-locale.mjs");
const typecheck = () => tsc();
const vendor = () => node("system/scripts/build-vendor.mjs");
const publishable = () => {
  vendor();
  node("system/scripts/build-css.mjs");
  node("system/scripts/build-esm.mjs");
  node("system/scripts/build-js.mjs");
};
const web = () => {
  viteBuild();
  node("ports/web/finalize.mjs");
};

if (command === "check") {
  validate();
  checkLocale();
  typecheck();
} else if (command === "dist") {
  publishable();
} else if (command === "build") {
  validate();
  checkLocale();
  typecheck();
  publishable();
  web();
  node("ports/web/check.mjs");
} else if (command === "export") {
  vendor();
  web();
  node("ports/pdf/export.mjs");
  node("ports/png/export.mjs");
} else if (command === "png") {
  publishable();
  node("ports/png/export.mjs", process.argv.slice(3));
} else {
  console.error("usage: node system/scripts/run.mjs <check|dist|build|export|png>");
  process.exit(1);
}
