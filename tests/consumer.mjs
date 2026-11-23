/* Isolated external-consumer integration test.
   Usage: node tests/consumer.mjs
   Requires network access (npm install of the tarball and esbuild in a temp dir).
   Nothing is installed into this repository. */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BASE = fs.existsSync("/tmp/opencode") ? "/tmp/opencode" : os.tmpdir();
const TMP = fs.mkdtempSync(path.join(BASE, "ui-consumer-"));
const results = [];
const check = (name, condition, detail = "") =>
    results.push({ name, pass: Boolean(condition), detail });
const run = (cmd, args, cwd) => execFileSync(cmd, args, {
    cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 120000,
});

const report = () => {
    for (const r of results) {
        console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.pass ? "" : " — " + r.detail}`);
    }
    const failed = results.filter((r) => !r.pass).length;
    console.log(`\n${results.length - failed}/${results.length} passed, ${failed} failed`);
    if (failed) console.log(`Consumer workspace kept for inspection: ${TMP}`);
    else fs.rmSync(TMP, { recursive: true, force: true });
    process.exit(failed ? 1 : 0);
};

try {
    // 1-3. Pack, create a fresh consumer, install the tarball and a bundler.
    const packOut = run("npm", ["pack", "--pack-destination", TMP], ROOT);
    const tarball = path.join(TMP, packOut.trim().split("\n").pop().trim());
    check("consumer: npm pack produced a tarball", fs.existsSync(tarball), tarball);

    fs.mkdirSync(path.join(TMP, "consumer"));
    const C = path.join(TMP, "consumer");
    fs.writeFileSync(path.join(C, "package.json"), JSON.stringify({
        name: "ui-library-consumer-test", version: "1.0.0", private: true, type: "module",
    }, null, 2) + "\n");
    run("npm", ["install", tarball, "--silent"], C);
    run("npm", ["install", "-D", "esbuild", "--silent"], C);
    check("consumer: tarball installed", fs.existsSync(path.join(C, "node_modules/ui-library/index.js")));
    check("consumer: fonts installed",
        fs.readdirSync(path.join(C, "node_modules/ui-library/styles/fonts")).filter((f) => f.endsWith(".woff2")).length === 3);
    check("consumer: license texts installed",
        fs.readdirSync(path.join(C, "node_modules/ui-library/licenses")).length >= 8);

    // 4-5. Bundle a consumer entry that imports public exports.
    fs.writeFileSync(path.join(C, "entry.js"), `
import { Modal, Select, Toast, Menubar, DropdownMenu, ContextMenu, Textarea } from "ui-library";
window.__AUDIT = JSON.stringify({
  Modal: typeof Modal, Select: typeof Select, Toast: typeof Toast,
  Menubar: typeof Menubar, DropdownMenu: typeof DropdownMenu, ContextMenu: typeof ContextMenu,
  Textarea: typeof Textarea
});
`);
    const esbuild = path.join(C, "node_modules/.bin/esbuild");
    run(esbuild, ["entry.js", "--bundle", "--outfile=app.js", "--format=iife",
        "--loader:.css=css", "--loader:.woff2=file", "--asset-names=assets/[name]-[hash]"], C);
    const bundle = fs.readFileSync(path.join(C, "app.js"), "utf8");
    check("consumer: bundler retained component scripts", bundle.includes("window.Modal =") && bundle.length > 500000,
        `bundle ${bundle.length} bytes`);
    const cssFile = fs.readdirSync(C).find((f) => f.startsWith("app") && f.endsWith(".css"));
    check("consumer: CSS entry emitted", Boolean(cssFile), String(cssFile));
    if (cssFile) {
        const css = fs.readFileSync(path.join(C, cssFile), "utf8");
        const urls = [...css.matchAll(/url\(["']?([^"')]+\.woff2)/g)].map((m) => m[1]);
        check("consumer: font URLs rewritten", urls.length === 3, JSON.stringify(urls));
        check("consumer: font assets exist on disk",
            urls.every((u) => fs.existsSync(path.join(C, "assets", path.basename(u)))), JSON.stringify(urls));
    }

    // 6-8. Load the bundle in a browser, verify exports, fonts and theme overrides.
    fs.writeFileSync(path.join(C, "page.html"), `<!doctype html><html><head>
<meta charset="utf-8"><link rel="stylesheet" href="${cssFile}">
</head><body><div id="probe" data-theme="light">probe</div><pre id="out">PENDING</pre>
<script src="app.js"></script><script>
(async () => {
  const out = document.getElementById("out");
  try {
    await document.fonts.load("14px Inter");
    await document.fonts.load('14px "Ioskeley Mono"');
    const root = getComputedStyle(document.documentElement);
    const darkBg = root.getPropertyValue("--bg").trim();
    document.documentElement.setAttribute("data-theme", "light");
    const lightBg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    const nested = getComputedStyle(document.getElementById("probe")).getPropertyValue("--bg").trim();
    const payload = {
      exports: JSON.parse(window.__AUDIT),
      darkBg, lightBg, nested,
      fontSans: root.getPropertyValue("--font-sans").trim(),
      interLoaded: document.fonts.check("14px Inter"),
      monoLoaded: document.fonts.check('14px "Ioskeley Mono"')
    };
    out.textContent = "AUDIT_RESULT:" + JSON.stringify(payload);
  } catch (error) { out.textContent = "AUDIT_ERROR:" + String(error); }
})();
</script></body></html>`);

    const chromium = process.env.CHROMIUM_BIN || "chromium";
    const dom = execFileSync(chromium, ["--headless", "--no-sandbox", "--disable-gpu",
        "--disable-dev-shm-usage", "--allow-file-access-from-files", "--virtual-time-budget=4000",
        "--dump-dom", "file://" + path.join(C, "page.html")],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 60000 });
    const match = dom.match(/AUDIT_RESULT:(\{.*?\})<\/pre>/s) || dom.match(/AUDIT_ERROR:([^<]*)<\/pre>/s);
    check("consumer: browser reported results", Boolean(match), match ? "" : dom.slice(-400));
    if (match && match[1].startsWith("{")) {
        const data = JSON.parse(match[1]);
        const allObjects = Object.values(data.exports).every((v) => v === "object");
        check("consumer: all public exports are objects in the browser", allObjects, JSON.stringify(data.exports));
        check("consumer: default dark theme applied", data.darkBg === "#212527", data.darkBg);
        check("consumer: light theme applied", data.lightBg === "#eef1f2", data.lightBg);
        check("consumer: nested theme scope applied", data.nested === "#eef1f2", data.nested);
        check("consumer: font tokens resolved", data.fontSans.includes("Inter"), data.fontSans);
        check("consumer: Inter font loaded", data.interLoaded);
        check("consumer: Ioskeley Mono font loaded", data.monoLoaded);
    }
} catch (error) {
    check("consumer: harness executed without throwing", false, String(error && error.stack || error));
}

report();
