import { defineConfig } from "vite";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export default defineConfig({
  root: resolve(ROOT, "ports/web"),
  base: "./",
  resolve: {
    alias: { "ui-library": resolve(ROOT, "src/index.ts") },
  },
  build: {
    outDir: resolve(ROOT, "system/dist/web"),
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: { output: { format: "iife" } },
  },
});
