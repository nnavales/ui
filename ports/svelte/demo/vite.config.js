import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");

// Dev serves the TypeScript sources: dist directories are deleted and
// recreated by every build, and a long-running server that hits that
// window caches the failed resolution. Production builds bundle the
// shipped dist artifacts, so the demo exercises what gets published.
export default defineConfig(({ command }) => {
  const serve = command === "serve";
  return {
    root: HERE,
    base: "./",
    plugins: [svelte()],
    resolve: {
      alias: [
      ...(serve
        ? [
            {
              find: /^\.\.\/\.\.\/\.\.\/system\/dist\/esm\/(.*)$/,
              replacement: resolve(ROOT, "src") + "/$1",
            },
          ]
        : []),
        {
          find: /^@nnavales\/ui\/svelte$/,
          replacement: resolve(ROOT, serve ? "ports/svelte/src/index.ts" : "ports/svelte/dist/index.js"),
        },
        {
          find: /^@nnavales\/ui$/,
          replacement: resolve(ROOT, serve ? "src/index.ts" : "system/dist/esm/index.js"),
        },
      ],
    },
    build: {
      outDir: resolve(HERE, "dist"),
      emptyOutDir: true,
      modulePreload: false,
      rollupOptions: {
        output: { format: "iife" },
      },
    },
  };
});
