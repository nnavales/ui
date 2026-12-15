#!/usr/bin/env node
// The demo is opened from file:// by the React browser tests. Vite emits
// a module script with crossorigin; a classic deferred script works there.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const path = resolve(ROOT, "ports/react/demo/dist/index.html");
const html = readFileSync(path, "utf8")
  .replace(/<script type="module" crossorigin /g, "<script defer ")
  .replace(/<link rel="stylesheet" crossorigin /g, '<link rel="stylesheet" ');
writeFileSync(path, html, "utf8");
console.log("react demo: finalized index.html for file:// use");
