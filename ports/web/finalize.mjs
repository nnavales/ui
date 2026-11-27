#!/usr/bin/env node
// The catalog is opened from file:// by PDF and PNG exports. Vite always
// emits a module script with crossorigin; a classic deferred script works there.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const path = resolve(ROOT, "system/dist/web/index.html");
const html = readFileSync(path, "utf8")
  .replace(/<script type="module" crossorigin /g, '<script defer ')
  .replace(/<link rel="stylesheet" crossorigin /g, '<link rel="stylesheet" ');
writeFileSync(path, html, "utf8");
console.log("web port: finalized index.html for file:// use");
