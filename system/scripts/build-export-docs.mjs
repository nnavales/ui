#!/usr/bin/env node
// Generates docs/png/ and docs/pdf/ reference docs from export templates/examples.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CHECK = process.argv.includes("--check");

const DESCRIPTIONS = {
  agenda: "Weekly agenda grid",
  "breaking-news": "Breaking news headline",
  chart: "Any chart preset",
  code: "Code snippet",
  diagram: "Box-and-arrow diagram",
  "fact-check": "Fact-check verdict",
  hemicycle: "Parliament seat semicircle. Supports manual seat distribution via `rows` (rows sorted by size; each row spans full semicircle, spacing adjusts per row).",
  kpi: "Big number / milestone",
  map: "Argentina choropleth by province",
  "market-quote": "Price, variation and line chart",
  "myth-vs-reality": "Myth vs. reality columns",
  "open-graph": "Social card (Open Graph)",
  pictogram: "People pictogram / unit chart",
  poll: "Poll results bars",
  quadrant: "2x2 quadrant chart",
  quote: "Quote / testimony",
  ranking: "Ranked list, big numbers",
  table: "Comparison table",
  "thread-cover": "Thread cover headline",
  tierlist: "Tier list tiles",
  timeline: "Horizontal timeline",
};

const CANVAS = {
  map: "768x1152 (vertical), export 1536x2304",
  quadrant: "1024x1024 (square), export 2048x2048",
  "open-graph": "1200x630, export 1200x630 (scale 1)",
};
const DEFAULT_CANVAS = "1024x576 (16:9), export 2048x1152 (scale 2)";

const TEMPLATE_NOTES = {
  chart: "Renders a chart preset from the `preset` + chart data fields. Use Chart docs/presets for valid `preset` and data shape.",
  "open-graph": "Social card format. Uses its own 1200x630 canvas by default.",
  map: "Argentina choropleth. Uses vertical canvas by default.",
  quadrant: "2x2 quadrant. Uses square canvas by default.",
  "breaking-news": "Uses ambient background and red-accent visual treatment.",
  "thread-cover": "Thread cover with ambient background.",
  kpi: "Big metric card with optional ambient background.",
  "market-quote": "Price + stats + sparkline/chart, with ambient background.",
};

const FIELD_NOTES = {
  template: "Template id (must match template name).",
  kicker: "Small label above title.",
  title: "Main title.",
  subtitle: "Supporting title/description.",
  footer: "Footer/source text.",
  ambient: "Ambient background config object (e.g. accent color).",
  deltaTone: "Delta tone/style (semantic up/down or equivalent supported tone).",
  preset: "Chart preset id (for chart template).",
  data: "Chart/template data payload; shape depends on preset/template.",
  labels: "Chart labels toggle or labels data depending on template.",
  barWidth: "Bar width (px number or category percentage string).",
  code: "Code/diagram source string.",
  language: "Code language.",
  options: "Option/list items (template-specific objects).",
  rows: "Rows/items (template-specific objects).",
  headers: "Table header labels.",
  values: "Numeric values.",
  note: "Small note/caption.",
  source: "Source/attribution text.",
  handle: "Handle/account text.",
  site: "Site/domain text.",
  cta: "Call to action text.",
  verdict: "Verdict label.",
  verdictColor: "Verdict color (hex or supported color value).",
  claim: "Claim text being evaluated.",
  evidence: "Evidence/supporting text.",
  pill: "Pill/badge text.",
  time: "Time label.",
  support: "Supporting text.",
  description: "Description/body text.",
  items: "List of items.",
  days: "Agenda days/items.",
  parties: "Hemicycle parties/items.",
  regions: "Map regions values.",
  palette: "Color palette config.",
  stats: "Metric/stat items.",
  chart: "Embedded chart config.",
  filled: "Filled count/value.",
  total: "Total count/value.",
  cols: "Column count.",
  fraction: "Fraction label/value.",
  name: "Name/label.",
  role: "Role/subtitle.",
  initials: "Initials/avatar fallback.",
  quote: "Quote text.",
};

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const codeBlock = (lang, code) => `\`\`\`${lang}\n${String(code).trim()}\n\`\`\``;

const api = readJson(resolve(ROOT, "apps/docs/src/api.json"));
const chart = api.components?.Chart?.chart;
const chartPresets = chart?.presets ?? [];
const chartGroups = chart?.groups ?? [];

const examplesDir = resolve(ROOT, "ports/png/examples");
const templates = readdirSync(examplesDir).filter((f) => f.endsWith(".json")).sort().map((f) => f.slice(0, -5));

const outputs = new Map();

const png = [];
png.push("# PNG export catalog");
png.push("");
png.push("Template catalog for `@nnavales/ui` PNG export. PNG is template/data-driven: pick a template, fill its JSON data, export.");
png.push("");
png.push("## Pipeline");
png.push("");
png.push("1. **Discover template**: `ui png list` or this catalog.");
png.push("2. **Scaffold data**: `ui png create <template> --out <file.json>` (or copy `ports/png/examples/<template>.json`).");
png.push("3. **Edit data**: change content fields only; keep template structure/order.");
png.push("4. **Export**: `ui png --data <file.json> --out <file.png>`.");
png.push("5. **Optional overrides**: theme/scale/size/input selector only when needed.");
png.push("");
png.push("## Commands");
png.push("");
png.push(codeBlock("bash", `ui png list
ui png create <template> --out <file.json>
ui png --data <file.json> --out <file.png>
# repo:
npm run png -- --data <file.json> --out <file.png>
# direct:
node ports/png/export.mjs --data <file.json> --out <file.png>`));
png.push("");
png.push("## Options / modes");
png.push("");
png.push("| Option | Notes |");
png.push("| --- | --- |");
png.push("| `--data <file.json>` | JSON file, inline JSON, or `-` for stdin. |");
png.push("| `--template <name>` | Template name (can also come from JSON `template`). |");
png.push("| `--out <file.png>` | Output path. |");
png.push("| `--theme dark|light|both` | Theme export mode. |");
png.push("| `--scale N` | Export scale. |");
png.push("| `--width N --height N` | Override canvas size. |");
png.push("| `--input <file.html>` | Render raw HTML instead of template data. |");
png.push("| `--selector <css>` | Capture selector (default `.post`). |");
png.push("");
png.push("## Templates (catalog)");
png.push("");
png.push("| Template | Use | Canvas | Reference |");
png.push("| --- | --- | --- | --- |");
for (const t of templates) {
  png.push(`| \`${t}\` | ${DESCRIPTIONS[t] || ""} | ${CANVAS[t] || DEFAULT_CANVAS} | [templates/${t}.md](templates/${t}.md) |`);
}
png.push("");
outputs.set("docs/png/README.md", png.join("\n") + "\n");

for (const t of templates) {
  const example = readJson(resolve(examplesDir, `${t}.json`));
  const lines = [];
  lines.push(`# ${t}`);
  lines.push("");
  lines.push(DESCRIPTIONS[t] || "PNG template.");
  lines.push("");
  lines.push(`- **Template id:** \`${t}\``);
  lines.push(`- **Canvas:** ${CANVAS[t] || DEFAULT_CANVAS}`);
  lines.push(`- **Example data:** \`ports/png/examples/${t}.json\``);
  if (TEMPLATE_NOTES[t]) lines.push(`- **Note:** ${TEMPLATE_NOTES[t]}`);
  lines.push("");
  lines.push("## Scaffold");
  lines.push("");
  lines.push(codeBlock("bash", `ui png create ${t} --out ${t}.json`));
  lines.push("");
  lines.push("## Export");
  lines.push("");
  lines.push(codeBlock("bash", `ui png --data ${t}.json --out ${t}.png`));
  lines.push("");

  if (t === "chart" && chartPresets.length) {
    lines.push("## Chart variants (presets)");
    lines.push("");
    for (const g of chartGroups) {
      const items = chartPresets.filter((p) => p.group === g.id);
      if (!items.length) continue;
      lines.push(`### ${g.title}`);
      lines.push("");
      for (const p of items) {
        const dataFields = (p.data || []).map((d) => `\`${d.name}${d.optional ? "?" : ""}\``).join(", ");
        lines.push(`- \`${p.id}\` — ${p.title}. ${p.description}${dataFields ? ` Data: ${dataFields}.` : ""}`);
      }
      lines.push("");
    }
    lines.push("Use `preset` and provide the matching data shape. For full option/data contracts, use the Chart component API (`docs/components/chart.md`) and the chart preset catalog in `apps/docs/src/api.json`.");
    lines.push("");
  }

  lines.push("## Data fields");
  lines.push("");
  lines.push("| Field | Type | Example | Notes |");
  lines.push("| --- | --- | --- | --- |");
  for (const [k, v] of Object.entries(example)) {
    const type = Array.isArray(v) ? "array" : (v === null ? "null" : typeof v);
    let sample = "";
    if (typeof v === "string") sample = v.length > 60 ? v.slice(0, 57) + "..." : v;
    else if (typeof v === "number" || typeof v === "boolean") sample = String(v);
    else if (Array.isArray(v)) sample = `[${v.length} items]`;
    else if (v && typeof v === "object") sample = `{${Object.keys(v).slice(0,4).join(", ")}${Object.keys(v).length>4?", ...":""}}`;
    const note = FIELD_NOTES[k] || "";
    lines.push(`| \`${k}\` | ${type} | ${String(sample).replace(/\|/g, "\\|")} | ${note} |`);
  }
  lines.push("");
  lines.push("## Example JSON");
  lines.push("");
  lines.push(codeBlock("json", JSON.stringify(example, null, 2)));
  lines.push("");
  outputs.set(`docs/png/templates/${t}.md`, lines.join("\n") + "\n");
}

const pdf = [];
pdf.push("# PDF export catalog");
pdf.push("");
pdf.push("Reference for `@nnavales/ui` PDF export. PDF is document-model driven (Doc JSON) or HTML input rendered through the exporter.");
pdf.push("");
pdf.push("## Pipeline");
pdf.push("");
pdf.push("1. **Scaffold**: `ui pdf create --out <doc.json>` (or copy `ports/pdf/template.json`).");
pdf.push("2. **Edit document**: fill `metadata`, `header`, `sections[]` with supported blocks.");
pdf.push("3. **Export**: `ui pdf --data <doc.json> --out <file.pdf>`.");
pdf.push("4. **Optional web copy**: add `--html`.");
pdf.push("");
pdf.push("## Commands");
pdf.push("");
pdf.push(codeBlock("bash", `ui pdf create --out <doc.json>
ui pdf --data <doc.json> --out <file.pdf>
ui pdf --data <doc.json> --out <file.pdf> --html
# repo:
npm run pdf -- --data <doc.json> --out <file.pdf>
# direct:
node ports/pdf/export.mjs --input <doc.json> --out <file.pdf>`));
pdf.push("");
pdf.push("## Options / modes");
pdf.push("");
pdf.push("| Option | Notes |");
pdf.push("| --- | --- |");
pdf.push("| `--data <file.json|file.html>` | Input doc JSON or HTML (also positional). |");
pdf.push("| `--input <file.json|file.html>` | Explicit input path. |");
pdf.push("| `--out <file.pdf>` | Output PDF path. |");
pdf.push("| `--html` | Also emit static web copy. |");
pdf.push("| `--force` | Overwrite (for create). |");
pdf.push("");
pdf.push("## Document model");
pdf.push("");
pdf.push("### Top-level");
pdf.push("- `lang?` (string, BCP 47, default `en`).");
pdf.push("- `metadata?` (object): `subtitle?`, `brand?`, `logo?`, `cover?`, `authors?[]` (`name`, `role?`), `publishedAt?`, `extra?` (record string:string), `accent?` (hex or `var(--accent-*)`).");
pdf.push("- `header` (required): `title` required; optional `kicker?`, `intro?`, `badges?[]`.");
pdf.push("- `sections[]` (required): section has `id?`, `title?`, `children[]` (blocks or nested sections).");
pdf.push("");
pdf.push("### Block types (all support `pageBreakBefore?: boolean`)");
pdf.push("- `heading` — `level: 2|3`, `text`");
pdf.push("- `paragraph` — `text`");
pdf.push("- `list` — `items[]`, `ordered?`");
pdf.push("- `image` — `src`, `alt`, `caption?`");
pdf.push("- `chart` — `config` (Chart config), `caption?`");
pdf.push("- `code` — `language`, `code`, `filename?`, `caption?`");
pdf.push("- `table` — `headers[]`, `rows[][]`, `align?` (`left|right` per column), `caption?`");
pdf.push("- `divider`");
pdf.push("- `html` — `html` (raw markup), `title?`, `caption?`");
pdf.push("- `mermaid` — `code`, `title?`, `caption?`");
pdf.push("");
pdf.push("### Inline links");
pdf.push("- Text fields support `[label](target)`.");
pdf.push("- Allowed targets: `http(s)://...`, `mailto:...`, `#anchor`. Anything else stays literal text.");
pdf.push("");
pdf.push("### Chart config in PDF");
pdf.push("- Preset form: `{ preset, data, ... }` plus common options (`title`, `description`, `legend`, `expand`, `labels`, `barWidth`, `palette/colors`, `card`, `className`, `controls`).");
pdf.push("- Raw form: `{ option: { ... } }` (full ECharts option).");
pdf.push("");
pdf.push("## Notes");
pdf.push("- PDF renders light mode. Web copy can toggle themes on screen.");
pdf.push("- Uses system Chromium/Chrome (`CHROMIUM_PATH` to override).");
pdf.push("- Export fails on unknown/missing required fields (including nested blocks) with field names.");
pdf.push("- Charts support all Chart presets via `config.preset` (+ data/options) or raw `config.option`; Mermaid is supported via `mermaid` blocks. Chart layout is normalized in PDF/web copy (same fixed layout).");
pdf.push("- Prefer adding context labels to media/figures: `caption` on `image`/`chart`/`code`/`table`; `title` + `caption` on `mermaid`/`html`; chart title via `config.title`. Use them whenever they help reading.");
pdf.push("- Prefer starting from `ports/pdf/template.json`; see `docs/PDF.md` for full manual.");
pdf.push("");
outputs.set("docs/pdf/README.md", pdf.join("\n") + "\n");

const generatedDirs = ["docs/png/templates"];
const existingGenerated = [];
for (const dir of generatedDirs) {
  const abs = resolve(ROOT, dir);
  if (!existsSync(abs)) continue;
  for (const name of readdirSync(abs)) if (name.endsWith(".md")) existingGenerated.push(`${dir}/${name}`);
}

if (CHECK) {
  const errors = [];
  for (const [rel, content] of outputs) {
    const abs = resolve(ROOT, rel);
    if (!existsSync(abs)) { errors.push(`missing ${rel}`); continue; }
    if (readFileSync(abs, "utf8") !== content) errors.push(`stale ${rel}`);
  }
  for (const rel of existingGenerated) if (!outputs.has(rel)) errors.push(`unexpected ${rel}`);
  if (errors.length) {
    console.error("export-docs:check: out of date");
    for (const e of errors) console.error(" -", e);
    process.exit(1);
  }
  console.log(`export-docs:check: ok (${outputs.size} files)`);
  process.exit(0);
}

for (const [rel, content] of outputs) {
  const abs = resolve(ROOT, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}
for (const rel of existingGenerated) if (!outputs.has(rel)) rmSync(resolve(ROOT, rel));
console.log(`build-export-docs: wrote ${outputs.size} files`);
