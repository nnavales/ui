#!/usr/bin/env node
// Compiles the React wrappers in ports/react/src to ESM + types in
// ports/react/dist. Sources import the engine from system/dist/esm by
// relative path; src/ and dist/ sit at the same depth under ports/react,
// so the specifiers stay valid in the output without rewriting.
// Requires system/dist/esm to exist (run.mjs builds it first).
import { rmSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(ROOT, "ports/react/dist");

rmSync(OUT, { recursive: true, force: true });

const compile = spawnSync(
  process.execPath,
  [
    resolve(ROOT, "node_modules/typescript/bin/tsc"),
    "--project",
    resolve(ROOT, "ports/react/tsconfig.json"),
  ],
  { cwd: ROOT, encoding: "utf8" },
);

if (compile.status !== 0) {
  console.error(`build-react: ${compile.stdout}${compile.stderr}`.trim());
  process.exit(1);
}
console.log("build-react: wrote ports/react/dist");
