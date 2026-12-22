#!/usr/bin/env node
// Verifies (or updates) the frozen API contract fingerprint.
// Usage: node system/scripts/api-freeze.mjs [check|update]
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const FREEZE_FILE = resolve(ROOT, "system/scripts/api-freeze.json");
const API_FILES = [
  "apps/docs/src/api.json",
  "apps/docs/src/api-react.json",
  "apps/docs/src/api-svelte.json",
];
const SCHEMA_VERSION = 1;
const mode = process.argv[2] ?? "check";

const sortKeys = (value) => {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortKeys(value[key])]),
    );
  }
  return value;
};

const canonicalJson = (value) =>
  `${JSON.stringify(sortKeys(value), null, 2).replace(/\r\n/g, "\n")}\n`;

const hashFile = (relativePath) => {
  const absolutePath = resolve(ROOT, relativePath);
  if (!existsSync(absolutePath)) {
    throw new Error(`api-freeze: missing API file ${relativePath}`);
  }
  const data = JSON.parse(readFileSync(absolutePath, "utf8"));
  return createHash("sha256").update(canonicalJson(data)).digest("hex");
};

if (mode !== "check" && mode !== "update") {
  console.error("usage: node system/scripts/api-freeze.mjs <check|update>");
  process.exit(1);
}

if (mode === "update") {
  const files = {};
  for (const file of API_FILES) files[file] = hashFile(file);
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  const freeze = {
    schemaVersion: SCHEMA_VERSION,
    algorithm: "sha256",
    frozenAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    files,
  };
  writeFileSync(FREEZE_FILE, `${JSON.stringify(freeze, null, 2)}\n`);
  console.log(`api-freeze: updated ${API_FILES.length} file hashes -> system/scripts/api-freeze.json`);
  process.exit(0);
}

if (!existsSync(FREEZE_FILE)) {
  console.error("api-freeze: missing system/scripts/api-freeze.json; run `npm run api:freeze -- update` after reviewing the API diff");
  process.exit(1);
}

const freeze = JSON.parse(readFileSync(FREEZE_FILE, "utf8"));
if (freeze.schemaVersion !== SCHEMA_VERSION) {
  console.error(`api-freeze: unsupported schemaVersion ${freeze.schemaVersion} (expected ${SCHEMA_VERSION})`);
  process.exit(1);
}
if (freeze.algorithm !== "sha256") {
  console.error(`api-freeze: unsupported algorithm ${freeze.algorithm} (expected sha256)`);
  process.exit(1);
}
if (typeof freeze.frozenAt !== "string" || !freeze.frozenAt.trim()) {
  console.error("api-freeze: frozenAt is missing");
  process.exit(1);
}

const configuredFiles = Object.keys(freeze.files ?? {});
const errors = [];
for (const file of API_FILES) {
  if (!configuredFiles.includes(file)) {
    errors.push(`missing hash for ${file}`);
    continue;
  }
  const actual = hashFile(file);
  if (actual !== freeze.files[file]) {
    errors.push(`${file} changed since the API was frozen`);
  }
}
for (const file of configuredFiles) {
  if (!API_FILES.includes(file)) errors.push(`unexpected frozen file ${file}`);
}

if (errors.length) {
  console.error("api-freeze: API contract changed:");
  for (const error of errors) console.error(`  - ${error}`);
  console.error("Review `npm run build:api` output, then run `npm run api:freeze -- update`.");
  process.exit(1);
}
console.log(`api-freeze: ok (${API_FILES.length} files, frozen ${freeze.frozenAt})`);
