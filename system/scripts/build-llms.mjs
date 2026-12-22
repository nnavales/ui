#!/usr/bin/env node
// Generates llms.txt, docs/components/<slug>.md and docs/recipes/<slug>.md from
// the frozen API JSON files plus the curated content in system/content/.
// Usage: node system/scripts/build-llms.mjs [--check]
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GROUPS, slugify } from "../../apps/docs/src/groups.ts";
import {
  CORE_TABLE_EXCLUSIONS,
  PROP_TIERS,
  compareFields,
  tierOfProp,
} from "./lib/api-normalize.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CHECK = process.argv.includes("--check");
const readJson = (relativePath) => JSON.parse(readFileSync(resolve(ROOT, relativePath), "utf8"));
const api = readJson("apps/docs/src/api.json");
const react = readJson("apps/docs/src/api-react.json");
const svelte = readJson("apps/docs/src/api-svelte.json");
const pkg = readJson("package.json");
const FRAMEWORK_DATA = { react, svelte };

const loadDirectory = async (relativeDir) => {
  const dir = resolve(ROOT, relativeDir);
  const files = readdirSync(dir).filter((name) => name.endsWith(".mjs")).sort();
  const out = {};
  for (const file of files) {
    const module = await import(pathToFileURL(resolve(dir, file)).href);
    const entry = module.default;
    if (!entry?.slug) throw new Error(`${relativeDir}/${file}: missing slug`);
    if (out[entry.slug]) throw new Error(`${relativeDir}/${file}: duplicate slug ${entry.slug}`);
    out[entry.slug] = entry;
  }
  return out;
};

const library = (await import(pathToFileURL(resolve(ROOT, "system/content/library.mjs")).href)).default;
const componentContent = await loadDirectory("system/content/components");
const recipeContent = await loadDirectory("system/content/recipes");

const componentNames = Object.keys(api.components);
const missingComponentContent = componentNames.filter((name) => !componentContent[slugify(name)]);
if (missingComponentContent.length) {
  throw new Error(`build-llms: missing content for ${missingComponentContent.join(", ")}`);
}
const extraComponentContent = Object.keys(componentContent).filter(
  (slug) => !componentNames.some((name) => slugify(name) === slug),
);
if (extraComponentContent.length) {
  throw new Error(`build-llms: content has unknown slug(s) ${extraComponentContent.join(", ")}`);
}

// --- markdown helpers -------------------------------------------------------

const cell = (value) =>
  String(value ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .trim();

const inlineCode = (value) => {
  const text = String(value);
  if (!text) return "";
  const fence = text.includes("`") ? "``" : "`";
  const pad = fence === "``" ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
};

const table = (head, rows) => {
  if (!rows.length) return "";
  const lines = [
    `| ${head.map(cell).join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`),
  ];
  return lines.join("\n");
};

const codeBlock = (language, code) => `\`\`\`${language}\n${String(code).trim()}\n\`\`\``;

const parseTypeParts = (type) => {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const ch of String(type)) {
    if ("<([{".includes(ch)) depth++;
    if (">)]}".includes(ch)) depth--;
    if (ch === "|" && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts.join(" | ");
};

const fieldDefault = (value) => (!value || value === "-" ? "-" : inlineCode(value));

const fieldDescription = (field) => {
  const values = field.values?.length ? `Values: ${field.values.join(", ")}.` : "";
  return [field.description ?? "", values].filter(Boolean).join(" ").trim();
};

const optionTable = (fields) =>
  table(
    ["Option", "Type", "Required", "Default", "Description"],
    fields.map((field) => [
      inlineCode(field.name),
      inlineCode(parseTypeParts(field.type)),
      field.optional ? "No" : "Yes",
      fieldDefault(field.defaultValue),
      fieldDescription(field),
    ]),
  );

const orderedFrameworkRows = (component, framework, entry) => {
  const rows = [];
  let index = 0;
  const add = (kind, fields) => {
    for (const field of fields ?? []) {
      rows.push({
        kind,
        field,
        tier: tierOfProp(component, framework, { ...field, kind }),
        index: index++,
      });
    }
  };
  add("prop", entry.props);
  add("slot", entry.slots);
  add("event", entry.events);
  add("subcomponent", entry.subcomponents);
  return rows.sort((a, b) => compareFields(a, b) || a.index - b.index);
};

const frameworkTable = (rows) =>
  table(
    ["Name", "Kind", "Type", "Default", "Description"],
    rows.map((row) => {
      const field = row.field;
      const kind = { prop: "Prop", slot: "Slot", event: "Event", subcomponent: "Subcomponent" }[row.kind];
      const name = field.optional === false ? `${inlineCode(field.name)} (required)` : inlineCode(field.name);
      const type = row.kind === "subcomponent" ? "Component" : parseTypeParts(field.type ?? "");
      const fallback = row.kind === "subcomponent" ? "-" : field.defaultValue ?? "-";
      const description = row.kind === "subcomponent"
        ? field.description ?? ""
        : row.kind === "prop"
          ? fieldDescription(field)
          : field.description ?? "";
      return [name, kind, inlineCode(type), fieldDefault(fallback), description];
    }),
  );

const frameworkSection = (component, framework, entry) => {
  const rows = orderedFrameworkRows(component, framework, entry);
  if (!rows.length) return "No framework-specific props, slots, events, or subcomponents.\n";
  const subRows = rows.filter((row) => row.kind === "subcomponent");
  const normalRows = rows.filter((row) => row.kind !== "subcomponent");
  const blocks = [];

  if (subRows.length) {
    const earlyRows = normalRows.filter((row) => row.tier <= PROP_TIERS.children);
    const lateRows = normalRows.filter((row) => row.tier > PROP_TIERS.children);
    if (earlyRows.length) {
      blocks.push(`#### Props\n\n${frameworkTable(earlyRows)}`);
    }
    const subBlocks = subRows.map((row) => {
      const sub = row.field;
      const subProps = orderedFrameworkRows(component, framework, {
        props: sub.props ?? [],
        slots: [],
        events: [],
        subcomponents: [],
      });
      const title = `#### ${sub.name}`;
      const description = sub.description ? `${sub.description}\n\n` : "";
      return `${title}\n\n${description}${subProps.length ? frameworkTable(subProps) : "This subcomponent has no props."}`;
    });
    blocks.push(`#### Children and subcomponents\n\n${subBlocks.join("\n\n")}`);
    if (lateRows.length) {
      blocks.push(`#### Advanced props and events\n\n${frameworkTable(lateRows)}`);
    }
  } else {
    const hasEvents = normalRows.some((row) => row.kind === "event");
    blocks.push(`#### ${hasEvents ? "Props and events" : "Props"}\n\n${frameworkTable(normalRows)}`);
  }
  return `${blocks.join("\n\n")}\n`;
};

const vanillaSection = (component, entry) => {
  const blocks = [];
  if (entry.options.length && component !== "Chart") {
    blocks.push(`#### Options\n\n${optionTable(entry.options)}`);
  }
  if (entry.jsApi.length) {
    blocks.push(
      `#### Methods\n\n${table(
        ["Method", "Signature", "Description"],
        entry.jsApi.map((method) => [
          inlineCode(method.name),
          inlineCode(parseTypeParts(method.type ?? "")),
          method.description ?? "",
        ]),
      )}`,
    );
  }
  if (entry.coreEvents.length) {
    blocks.push(
      `#### Events\n\n${table(
        ["Event", "Description"],
        entry.coreEvents.map((name) => [inlineCode(name), "Custom event dispatched from the component element."]),
      )}`,
    );
  }
  if (!blocks.length) {
    return "This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.\n";
  }
  return `${blocks.join("\n\n")}\n`;
};

const chartSection = (component, entry) => {
  if (component !== "Chart" || !entry.chart) return "";
  const chart = entry.chart;
  const geometryNames = new Set(chart.geometry.map((field) => field.name));
  const blocks = [];
  blocks.push(`### Chart options\n\n${optionTable(chart.config.filter((field) => !geometryNames.has(field.name)))}`);
  blocks.push(
    `### Geometry options\n\n${table(
      ["Option", "Type", "Description", "Presets"],
      chart.geometry.map((field) => [
        inlineCode(field.name),
        inlineCode(parseTypeParts(field.type)),
        field.description,
        field.appliesTo.map(inlineCode).join(" "),
      ]),
    )}`,
  );
  for (const group of chart.groups) {
    const presets = chart.presets.filter((preset) => preset.group === group.id);
    if (!presets.length) continue;
    blocks.push(
      `### ${group.title} presets\n\n${group.description}\n\n${table(
        ["Preset", "Data", "Geometry", "Description"],
        presets.map((preset) => [
          `${inlineCode(preset.id)} (${preset.title}; ${preset.example})`,
          preset.data
            .map((field) => `${inlineCode(`${field.name}${field.optional ? "?" : ""}: ${field.type}`)} ${field.description}`)
            .join(" "),
          preset.geometry.length ? preset.geometry.map(inlineCode).join(" ") : "-",
          preset.description,
        ]),
      )}`,
    );
  }
  return `${blocks.join("\n\n")}\n`;
};

const baseTables = (component, entry) => {
  const blocks = [];
  if (entry.classes.length) {
    blocks.push(
      `### CSS classes\n\n${table(
        ["Class", "Kind", "Description"],
        entry.classes.map((item) => [inlineCode(`.${item.name}`), item.kind, item.description]),
      )}`,
    );
  }
  if (entry.dataAttributes.length) {
    blocks.push(
      `### Data attributes\n\n${table(
        ["Attribute", "Values", "Default"],
        entry.dataAttributes.map((attr) => [
          inlineCode(attr.name),
          attr.values?.length ? attr.values.map(inlineCode).join(", ") : "-",
          fieldDefault(attr.defaultValue),
        ]),
      )}`,
    );
  }
  if (entry.cssVars.length) {
    const exclusions = CORE_TABLE_EXCLUSIONS[component] ?? {};
    const notes = Object.entries(exclusions).map(
      ([variable, prop]) => `- React and Svelte expose ${inlineCode(variable)} through the ${inlineCode(prop)} prop.`,
    );
    const noteText = notes.length ? `\n\n${notes.join("\n")}` : "";
    blocks.push(
      `### CSS variables\n\n${table(
        ["Variable", "Value"],
        entry.cssVars.map((variable) => [inlineCode(variable.name), inlineCode(variable.value)]),
      )}${noteText}`,
    );
  }
  return blocks.length ? `${blocks.join("\n\n")}\n` : "";
};

const firstSentence = (text) => {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  const match = clean.match(/^.*?[.!?](?:\s|$)/);
  return (match ? match[0] : clean).trim();
};

const renderExamples = (content) => {
  const blocks = [];
  for (const [framework, label] of [["vanilla", "Vanilla"], ["react", "React"], ["svelte", "Svelte"]]) {
    const items = content.examples?.[framework] ?? [];
    const language = framework === "react" ? "tsx" : framework === "svelte" ? "svelte" : "html";
    const rendered = items.map(
      ([title, code]) => `#### ${title}\n\n${codeBlock(language, code)}`,
    );
    blocks.push(`### ${label}\n\n${rendered.join("\n\n")}`);
  }
  return `## Examples\n\n${blocks.join("\n\n")}\n`;
};

const renderComponent = (component, entry) => {
  const slug = slugify(component);
  const content = componentContent[slug];
  const languages = { vanilla: "html", react: "tsx", svelte: "svelte" };
  const minimal = ["vanilla", "react", "svelte"]
    .map(
      (framework) =>
        `### ${framework === "vanilla" ? "Vanilla" : framework === "react" ? "React" : "Svelte"}\n\n${codeBlock(
          languages[framework],
          content.minimal[framework],
        )}`,
    )
    .join("\n\n");

  const apiBlocks = [
    `### Vanilla\n\n${vanillaSection(component, entry)}`.trimEnd(),
    `### React\n\n${frameworkSection(component, "react", react.components[component])}`.trimEnd(),
    `### Svelte\n\n${frameworkSection(component, "svelte", svelte.components[component])}`.trimEnd(),
  ];
  const chart = chartSection(component, entry).trimEnd();
  if (chart) apiBlocks.push(chart);
  const base = baseTables(component, entry).trimEnd();
  if (base) apiBlocks.push(base);

  const when = (content.when ?? []).map((line) => `- ${line}`).join("\n");
  const avoid = (content.avoid ?? []).map((line) => `- ${line}`).join("\n");

  return `# ${component}

${entry.description.trim()}

## When to use

${when}

## When not to use

${avoid}

## Minimal usage

${minimal}

## API

${apiBlocks.join("\n\n")}

${renderExamples(content)}`;
};

const renderRecipe = (recipe) => {
  const blocks = [
    `# ${recipe.title}`,
    recipe.description,
    `## Components\n\n${recipe.components.map((name) => `- [${name}](../components/${slugify(name)}.md)`).join("\n")}`,
    `## Vanilla\n\n${codeBlock("html", recipe.code.vanilla)}`,
    `## React\n\n${codeBlock("tsx", recipe.code.react)}`,
    `## Svelte\n\n${codeBlock("svelte", recipe.code.svelte)}`,
  ];
  if (recipe.notes?.length) {
    blocks.push(`## Notes\n\n${recipe.notes.map((note) => `- ${note}`).join("\n")}`);
  }
  return `${blocks.join("\n\n")}\n`;
};

const renderLlms = () => {
  const lines = [];
  lines.push(`# ${library.title}`, "", `> ${library.summary}`, "");
  lines.push("## Imports", "");
  lines.push("### Vanilla", "", codeBlock("js", library.imports.vanilla), "");
  lines.push("### React", "", codeBlock("tsx", library.imports.react), "");
  lines.push("### Svelte", "", codeBlock("svelte", library.imports.svelte), "");
  lines.push("## Key rules", "", ...library.rules.map((rule) => `- ${rule}`), "");
  if (library.foundations?.length) {
    lines.push("## Foundations (tokens and page building)", "", ...library.foundations.map((item) => `- ${item}`), "");
  }
  lines.push("## Components", "");
  for (const group of GROUPS) {
    lines.push(`### ${group.label}`, "");
    for (const name of group.components) {
      const entry = api.components[name];
      const content = componentContent[slugify(name)];
      const summary = content?.when?.[0] ?? firstSentence(entry?.description);
      lines.push(`- [${name}](docs/components/${slugify(name)}.md): ${summary}`);
    }
    lines.push("");
  }
  lines.push("## Recipes", "");
  for (const recipe of Object.values(recipeContent).sort((a, b) => a.slug.localeCompare(b.slug))) {
    lines.push(`- [${recipe.title}](docs/recipes/${recipe.slug}.md): ${recipe.summary}`);
  }
  lines.push("");
  return lines.join("\n");
};

const outputs = new Map();
const llms = renderLlms();
outputs.set("llms.txt", llms);
for (const component of componentNames) {
  const md = renderComponent(component, api.components[component]);
  const slug = slugify(component);
  outputs.set(`docs/components/${slug}.md`, md);
}
for (const recipe of Object.values(recipeContent)) {
  const md = renderRecipe(recipe);
  outputs.set(`docs/recipes/${recipe.slug}.md`, md);
}

const generatedDirs = ["docs/components", "docs/recipes"];
const existingGenerated = [];
for (const dir of generatedDirs) {
  const absolute = resolve(ROOT, dir);
  if (!existsSync(absolute)) continue;
  for (const name of readdirSync(absolute)) {
    if (name.endsWith(".md")) existingGenerated.push(`${dir}/${name}`);
  }
}

if (CHECK) {
  const errors = [];
  for (const [relativePath, content] of outputs) {
    const absolute = resolve(ROOT, relativePath);
    if (!existsSync(absolute)) {
      errors.push(`missing ${relativePath}`);
      continue;
    }
    if (readFileSync(absolute, "utf8") !== content) errors.push(`stale ${relativePath}`);
  }
  for (const relativePath of existingGenerated) {
    if (!outputs.has(relativePath)) errors.push(`unexpected ${relativePath}`);
  }
  if (errors.length) {
    console.error("llms:check: generated docs are out of date:");
    for (const error of errors.slice(0, 40)) console.error(`  - ${error}`);
    if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more`);
    console.error("Run `npm run build:llms` and review the result.");
    process.exit(1);
  }
  console.log(`llms:check: ok (${outputs.size} generated files)`);
  process.exit(0);
}

for (const [relativePath, content] of outputs) {
  const absolute = resolve(ROOT, relativePath);
  mkdirSync(dirname(absolute), { recursive: true });
  writeFileSync(absolute, content);
}
for (const relativePath of existingGenerated) {
  if (!outputs.has(relativePath)) rmSync(resolve(ROOT, relativePath));
}
console.log(
  `build-llms: wrote llms.txt, ${componentNames.length} components and ${Object.keys(recipeContent).length} recipes (${pkg.name} v${api.version})`,
);
