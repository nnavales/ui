/* Static integration regressions for packaging, licensing and token wiring.
   Usage: node tests/integration.mjs */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");

const results = [];
const check = (name, condition, detail = "") =>
    results.push({ name, pass: Boolean(condition), detail });

const pkg = JSON.parse(read("package.json"));
const exportsKeys = Object.keys(pkg.exports["."]);

check("package: sideEffects keeps component JS",
    pkg.sideEffects.some((p) => p.includes("*.js")),
    JSON.stringify(pkg.sideEffects));
check("package: JS condition precedes style condition",
    exportsKeys.indexOf("import") < exportsKeys.indexOf("style"),
    exportsKeys.join(", "));
check("package: license texts are published", pkg.files.includes("licenses/"));

const licenseFiles = [
    "licenses/OFL-Inter.txt",
    "licenses/OFL-IoskeleyMono.txt",
    "licenses/MIT-Prism.txt",
    "licenses/Apache-2.0-ECharts.txt",
    "licenses/NOTICE-ECharts.txt",
    "licenses/BSD-3-Clause-d3.txt",
    "licenses/BSD-3-Clause-ZRender.txt",
    "licenses/ISC-Lucide.txt",
];
for (const file of licenseFiles) {
    try {
        check(`license: ${file} present and non-empty`, read(file).trim().length > 100);
    } catch {
        check(`license: ${file} present and non-empty`, false, "missing or unreadable");
    }
}
check("license: Prism notice names copyright holder",
    read("licenses/MIT-Prism.txt").includes("2012 Lea Verou"));
check("license: Lucide notice includes Feather MIT",
    read("licenses/ISC-Lucide.txt").includes("Cole Bemis"));
check("license: ECharts notice is shipped",
    read("licenses/NOTICE-ECharts.txt").includes("Apache ECharts"));
check("notice: full license texts are no longer disclaimed",
    !read("THIRD_PARTY_NOTICES.md").includes("full license texts are **not** included"));
check("notice: ambient background has no third-party dependency",
    !read("THIRD_PARTY_NOTICES.md").includes("@paper-design/shaders"));

const ambientDir = "components/ambient-background/";
check("ambient-background: stylesheet and script exist",
    fs.existsSync(path.join(ROOT, ambientDir, "ambient-background.css")) &&
    fs.existsSync(path.join(ROOT, ambientDir, "ambient-background.js")));
check("ambient-background: exact site shader is embedded",
    ["u_loop1", "blend_multi", "u_swirlIterations", "TRIANGLE_STRIP"]
        .every((token) => read(ambientDir + "ambient-background.js").includes(token)));
check("ambient-background: no vendored shader dependency",
    !fs.existsSync(path.join(ROOT, ambientDir, "vendor")));
check("ambient-background: registered in CSS and JS entry points",
    read("index.css").includes('@import "./components/ambient-background/ambient-background.css";') &&
    read("components/index.js").includes('export const AmbientBackground = window.AmbientBackground;'));
check("ambient-background: listed in the preview groups",
    JSON.parse(read("scripts/preview-groups.json")).groups.some((g) => g.items.includes("ambient-background")));

const calendarCss = read("components/calendar/calendar.css");
check("calendar: selected-day CSS matches aria-pressed",
    calendarCss.includes('[aria-pressed="true"]') && !calendarCss.includes('[aria-selected="true"]'));

const codeBlockCss = read("components/code-block/code-block.css");
check("code-block: syntax colors use theme-aware tokens",
    !/var\(--(?:chart-|accent-)(?:lilac|cyan|rose|sky)\)|var\(--cyan\)/.test(codeBlockCss));
for (const token of ["--code-atrule", "--code-function", "--code-selector", "--code-number",
    "--code-attribute", "--code-entity"]) {
    check(`tokens: ${token} defined and light-themed`,
        read("styles/themes/dark.css").includes(`${token}:`) &&
        read("styles/themes/light.css").includes(`${token}:`));
}

const globalCss = read("styles/global.css");
check("global: body uses the type scale", globalCss.includes("font-size: var(--text-sm)"));
check("global: focus uses the shared tokens",
    globalCss.includes("outline: var(--focus-ring-width)") &&
    globalCss.includes("outline-offset: var(--focus-ring-offset)"));

check("build: flat CSS bundle exists", fs.existsSync(path.join(ROOT, "styles/bundle.css")));
check("build: flat JS bundle exists", fs.existsSync(path.join(ROOT, "dist/ui-library.js")));
check("build: CSS bundle has no imports", !read("styles/bundle.css").includes("@import"));

const composition = ["stack", "group", "grid", "container", "separator"];
for (const name of composition) {
    check(`composition: ${name} component exists`,
        fs.existsSync(path.join(ROOT, "components", name, name + ".css")));
}
for (const removed of ["cluster", "divider", "flow", "flex"]) {
    check(`composition: ${removed} no longer exists`,
        !fs.existsSync(path.join(ROOT, "components", removed)) &&
        !fs.existsSync(path.join(ROOT, "styles", removed + ".css")));
}
const utilitiesCss = read("styles/utilities.css");
check("composition: .flow utility removed", !/\.flow\s*\{/.test(utilitiesCss));
check("composition: --flow-space token removed",
    !read("styles/tokens/layout.css").includes("--flow-space"));

const siteDir = path.join(ROOT, "preview", "pages");
const sitePages = fs.existsSync(siteDir)
    ? fs.readdirSync(siteDir, { recursive: true }).filter((f) => String(f).endsWith(".html")) : [];
check("preview: one page per component was generated", sitePages.length >= 60, `pages: ${sitePages.length}`);
check("preview: sidebar component is available", fs.existsSync(path.join(ROOT, "components/sidebar/sidebar.css")));
if (sitePages.length) {
    let broken = 0;
    let refs = 0;
    for (const page of sitePages) {
        const html = fs.readFileSync(path.join(siteDir, page), "utf8");
        for (const m of html.matchAll(/href="([^"#][^"]*)"/g)) {
            const target = m[1];
            if (/^(https?:|mailto:|data:)/.test(target)) continue;
            refs += 1;
            const resolved = path.resolve(path.dirname(path.join(siteDir, page)), target.split("#")[0]);
            if (target.split("#")[0] && !fs.existsSync(resolved)) broken += 1;
        }
    }
    check("preview: all local links resolve", broken === 0, `${broken} broken of ${refs} links`);
}

const failed = results.filter((r) => !r.pass);
for (const r of results) {
    console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.pass ? "" : " — " + r.detail}`);
}
console.log(`\n${results.length - failed.length}/${results.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
