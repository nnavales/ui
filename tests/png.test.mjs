import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXPORTER = resolve(ROOT, "ports/png/export.mjs");

const chromiumAvailable = () => [
  process.env.CHROMIUM_PATH,
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
  "/snap/bin/chromium",
  "/opt/homebrew/bin/chromium",
  "/usr/local/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].filter(Boolean).some((path) => existsSync(path));

function runExporter(args) {
  return spawnSync(process.execPath, [EXPORTER, ...args], { encoding: "utf8" });
}

function runData(data, outName = "out.png") {
  const dir = mkdtempSync(join(tmpdir(), "ui-png-test-"));
  const dataPath = join(dir, "data.json");
  const out = join(dir, outName);
  writeFileSync(dataPath, JSON.stringify(data));
  const result = runExporter(["--data", dataPath, "--theme", "dark", "--out", out]);
  return { ...result, out };
}

describe("png exporter validation", () => {
  it("rejects unknown nested fields by name", () => {
    const { status, stderr, out } = runData({
      template: "agenda",
      days: [{ label: "Lun", number: 12, evnts: [] }],
    });
    assert.equal(status, 1);
    assert.match(stderr, /days\[0\].*evnts/);
    assert.equal(existsSync(out), false);
  });

  it("rejects pictogram filled greater than total", () => {
    const { status, stderr, out } = runData({ template: "pictogram", filled: 99, total: 48 });
    assert.equal(status, 1);
    assert.match(stderr, /"filled" \(99\) must not exceed "total" \(48\)/);
    assert.equal(existsSync(out), false);
  });

  it("rejects an unknown chart preset", () => {
    const { status, stderr, out } = runData({
      template: "chart",
      preset: "preset-inventado",
      data: { labels: ["A"], series: [{ name: "S", data: [1] }] },
    });
    assert.equal(status, 1);
    assert.match(stderr, /"preset" "preset-inventado"/);
    assert.equal(existsSync(out), false);
  });

  it("rejects a map palette that does not match the distinct values", () => {
    const { status, stderr, out } = runData({
      template: "map",
      regions: [
        { name: "Jujuy", value: "Isabella" },
        { name: "Salta", value: "Olivia" },
      ],
      list: [{ name: "Isabella", color: "#fff" }],
      palette: ["#fff"],
    });
    assert.equal(status, 1);
    assert.match(stderr, /"palette" must have one colour per distinct region value \(2\)/);
    assert.equal(existsSync(out), false);
  });

  it("rejects a diagram without code", () => {
    const { status, stderr, out } = runData({ template: "diagram" });
    assert.equal(status, 1);
    assert.match(stderr, /missing required --data field\(s\): code/);
    assert.equal(existsSync(out), false);
  });

  it("rejects a non-numeric scale", () => {
    const dir = mkdtempSync(join(tmpdir(), "ui-png-test-"));
    const dataPath = join(dir, "data.json");
    writeFileSync(dataPath, JSON.stringify({ template: "kpi", label: "X", value: "1" }));
    const result = runExporter(["--data", dataPath, "--theme", "dark", "--scale", "abc", "--out", join(dir, "out.png")]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /--scale must be a positive number/);
  });
});

describe("png exporter rendering", { skip: !chromiumAvailable() }, () => {
  it("renders a minimal kpi post to a PNG file", () => {
    const { status, stderr, out } = runData({ template: "kpi", label: "Test", value: "42" });
    assert.equal(status, 0, stderr);
    assert.equal(existsSync(out), true);
    const header = readFileSync(out).subarray(0, 4);
    assert.deepEqual([...header], [137, 80, 78, 71]);
  });

  it("renders a post with an explicit lang", () => {
    const { status, stderr, out } = runData({ template: "kpi", lang: "es", label: "Test", value: "42" });
    assert.equal(status, 0, stderr);
    assert.equal(existsSync(out), true);
  });

  it("fails without writing a PNG when a template script throws", () => {
    const dir = mkdtempSync(join(tmpdir(), "ui-png-test-"));
    const htmlPath = join(dir, "broken.html");
    const dataPath = join(dir, "data.json");
    const out = join(dir, "out.png");
    writeFileSync(htmlPath, `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>.post{inline-size:1024px;block-size:576px}</style></head><body><main class="post">x</main><script>throw new Error("boom controlado");</script></body></html>`);
    writeFileSync(dataPath, JSON.stringify({ template: "broken" }));
    const result = runExporter(["--input", htmlPath, "--data", dataPath, "--theme", "dark", "--out", out]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /boom controlado/);
    assert.equal(existsSync(out), false);
  });
});
