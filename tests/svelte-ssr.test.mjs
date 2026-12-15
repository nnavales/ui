import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";
import { render } from "svelte/server";
import { ROOT } from "./helpers/catalog.mjs";

describe("svelte port: SSR", () => {
  it("server-renders the demo app without mounting client-only engines", async () => {
    const outDir = resolve(ROOT, "ports/svelte/demo/dist-ssr");
    try {
      await build({
        configFile: resolve(ROOT, "ports/svelte/demo/vite-ssr.config.js"),
        build: { ssr: "App.svelte" },
        logLevel: "error",
      });
      const mod = await import(pathToFileURL(resolve(outDir, "App.js")).href);
      const { html } = render(mod.default);
      assert.match(html, /btn-action/);
      assert.match(html, /select-trigger/);
      assert.match(html, /calendar-basic/);
      assert.doesNotMatch(html, /calendar-day/);
      assert.match(html, /Dialog body/);
    } finally {
      await rm(outDir, { recursive: true, force: true });
    }
  });
});
