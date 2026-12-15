import { resolve } from "node:path";
import base from "./vite.config.js";

// SSR smoke build for tests/svelte-ssr.test.mjs: same aliases as the
// demo, but ESM output (the demo config bundles IIFE for file:// use).
export default (env) => {
  const config = typeof base === "function" ? base(env) : base;
  config.build.rollupOptions.output.format = "esm";
  config.build.outDir = resolve(config.root, "dist-ssr");
  config.build.ssr = true;
  return config;
};
