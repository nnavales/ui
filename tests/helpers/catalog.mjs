import { chromium } from "playwright-core";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Shared browser launcher for the demo and docs suites. The catalog
// loader that used to live here went away with ports/web.
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export async function launchBrowser() {
  return chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
}
