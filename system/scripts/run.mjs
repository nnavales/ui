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

const validate = () => node("system/scripts/validate-tokens.mjs");
const checkLocale = () => node("system/scripts/check-locale.mjs");
const typecheck = () => tsc();
const vendor = () => node("system/scripts/build-vendor.mjs");
const buildReact = () => node("system/scripts/build-react.mjs");
const react = () => {
  node("system/scripts/build-esm.mjs");
  buildReact();
};
const buildSvelte = () => node("system/scripts/build-svelte.mjs");
const svelteBuild = () => {
  node("system/scripts/build-esm.mjs");
  buildSvelte();
};
const publishable = () => {
  vendor();
  node("system/scripts/build-css.mjs");
  node("system/scripts/build-esm.mjs");
  node("system/scripts/build-js.mjs");
  buildReact();
  buildSvelte();
};
// File exports (PNG posts, PDF documents) only need the classic
// bundles, their CSS and the peers.
const leanBuild = () => {
  vendor();
  node("system/scripts/build-css.mjs");
  node("system/scripts/build-esm.mjs");
  node("system/scripts/build-js.mjs");
};
const reactDemo = () => {
  run(process.execPath, [
    resolve(ROOT, "node_modules/vite/bin/vite.js"),
    "build",
    "--config",
    resolve(ROOT, "ports/react/demo/vite.config.js"),
  ]);
  node("ports/react/demo/finalize.mjs");
};
const svelteDemo = () => {
  run(process.execPath, [
    resolve(ROOT, "node_modules/vite/bin/vite.js"),
    "build",
    "--config",
    resolve(ROOT, "ports/svelte/demo/vite.config.js"),
  ]);
  node("ports/svelte/demo/finalize.mjs");
};
const docsDemo = () => {
  run(process.execPath, [
    resolve(ROOT, "node_modules/vite/bin/vite.js"),
    "build",
    "--config",
    resolve(ROOT, "apps/docs/vite.config.js"),
  ]);
  node("apps/docs/finalize.mjs");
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
  reactDemo();
  svelteDemo();
  docsDemo();
} else if (command === "export") {
  vendor();
  node("ports/pdf/export.mjs");
  node("ports/png/export.mjs");
} else if (command === "png") {
  leanBuild();
  node("ports/png/export.mjs", process.argv.slice(3));
} else if (command === "pdf") {
  leanBuild();
  node("ports/pdf/export.mjs", process.argv.slice(3));
} else if (command === "react") {
  react();
} else if (command === "svelte") {
  svelteBuild();
} else if (command === "docs") {
  docsDemo();
} else if (command === "api") {
  node("system/scripts/build-api.mjs");
} else if (command === "api:freeze") {
  node("system/scripts/api-freeze.mjs", process.argv.slice(3));
} else if (command === "llms") {
  node("system/scripts/build-llms.mjs");
} else if (command === "llms:check") {
  node("system/scripts/build-llms.mjs", ["--check"]);
} else {
  console.error("usage: node system/scripts/run.mjs <check|dist|build|export|png|pdf|react|svelte|docs|api|api:freeze|llms|llms:check>");
  process.exit(1);
}
