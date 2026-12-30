import apiData from "./api.json";
import reactData from "./api-react.json";
import svelteData from "./api-svelte.json";
import { codeBlockMarkup, escapeHtml } from "./preview.ts";
import {
  CLASS_TABLE_EXEMPTIONS,
  CORE_TABLE_EXCLUSIONS,
  PROP_TIERS,
  compareFields,
  tierOfProp,
} from "../../../system/scripts/lib/api-normalize.mjs";

export interface ApiOptionField {
  name: string;
  type: string;
  values: string[];
  optional: boolean;
  defaultValue: string;
  description: string;
}

export interface ApiComponent {
  name: string;
  description: string;
  jsApi: { name: string; type: string; optional?: boolean; description?: string }[];
  options: ApiOptionField[];
  coreEvents: string[];
  classes: { name: string; kind: string; description: string }[];
  dataAttributes: { name: string; values: string[]; defaultValue: string }[];
  cssVars: { name: string; value: string }[];
  chart?: ChartDocs;
}

export interface ChartDataField {
  name: string;
  type: string;
  optional: boolean;
  description: string;
}

export interface ChartPresetDoc {
  id: string;
  title: string;
  example: string;
  group: string;
  description: string;
  dataKeys: string[];
  geometry: string[];
  data: ChartDataField[];
}

export interface ChartDocs {
  summary: string;
  groups: { id: string; title: string; description: string }[];
  config: ApiOptionField[];
  geometry: { name: string; type: string; description: string; appliesTo: string[] }[];
  presets: ChartPresetDoc[];
  usage: { preset: string; option: string };
}

export const API = apiData as {
  version: string;
  components: Record<string, ApiComponent>;
  tokens: { name: string; value: string }[];
};
export type DocsFramework = "vanilla" | "react" | "svelte";

export const resolveDocsFramework = (): DocsFramework => {
  try {
    const param = new URLSearchParams(location.search).get("fw");
    if (param === "react" || param === "svelte") return param;
    const stored = localStorage.getItem("ui-docs-fw");
    if (stored === "react" || stored === "svelte") return stored;
  } catch {
    // No window available.
  }
  return "vanilla";
};

interface FrameworkProp {
  name: string;
  type: string;
  optional: boolean;
  defaultValue: string;
  description: string;
  values?: string[];
}

interface FrameworkEvent {
  name: string;
  type: string;
  optional?: boolean;
  defaultValue?: string;
  description: string;
}

interface FrameworkSlot {
  name: string;
  type: string;
  optional?: boolean;
  defaultValue?: string;
  description?: string;
}

interface FrameworkSubcomponent {
  name: string;
  type: string;
  description: string;
  props: FrameworkProp[];
}

interface FrameworkEntry {
  props: FrameworkProp[];
  events: FrameworkEvent[];
  slots: FrameworkSlot[];
  subcomponents?: FrameworkSubcomponent[];
  controller?: boolean;
  cssOnly?: boolean;
  chart?: ChartDocs;
}

const FRAMEWORK_DATA: Record<"react" | "svelte", { components: Record<string, FrameworkEntry> }> = {
  react: reactData as unknown as { components: Record<string, FrameworkEntry> },
  svelte: svelteData as unknown as { components: Record<string, FrameworkEntry> },
};

const splitType = (type: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of type) {
    if (ch === "<" || ch === "(" || ch === "[" || ch === "{") depth++;
    if (ch === ">" || ch === ")" || ch === "]" || ch === "}") depth--;
    if (ch === "|" && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
};

const typeCode = (type: string): string =>
  `<code class="code-inline">${escapeHtml(splitType(type).join(" | "))}</code>`;

const defaultCell = (value: string): string =>
  !value || value === "-" ? "" : `<code class="code-inline">${escapeHtml(value)}</code>`;

const ELEMENT_FOR_CLASS: Record<string, string> = {
  btn: "button",
  input: "input",
  textarea: "textarea",
  label: "label",
  badge: "span",
  avatar: "span",
  kbd: "kbd",
  table: "table",
  chip: "span",
  "code-inline": "code",
  separator: "hr",
  skeleton: "span",
};

const USAGE_OVERRIDES: Record<string, string> = {
  Toast: `import { Toast } from "@nnavales/ui";\n\nToast.show({ title: "Saved" });`,
  Label: `<label class="label" for="email">Email</label>\n<input class="input" id="email" type="email">`,
  Field: `<div class="field">\n  <div class="field-content">\n    <label class="field-title" for="email">Email</label>\n    <input class="input" id="email" type="email">\n    <p class="field-error">Error message</p>\n  </div>\n</div>`,
  Textarea: `<textarea class="textarea" placeholder="Write a message..." aria-label="Message"></textarea>`,
  Breadcrumb: `<nav class="breadcrumb" aria-label="Breadcrumb">\n  <ol class="breadcrumb-list">\n    <li><a class="breadcrumb-link" href="#">Home</a></li>\n    <li><a class="breadcrumb-current" aria-current="page">Library</a></li>\n  </ol>\n</nav>`,
  Item: `<a class="item item-link" href="#">\n  <!-- Item markup -->\n</a>`,
};

const table = (head: string[], rows: string[][]): string => `
<div class="table-scroll" tabindex="0" role="region" aria-label="API table">
  <table class="table">
    <thead class="table-header"><tr class="table-row">${head.map((h) => `<th class="table-head" scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>
      ${rows.map((row) => `<tr class="table-row">${row.map((cell) => `<td class="table-cell">${cell}</td>`).join("")}</tr>`).join("")}
    </tbody>
  </table>
</div>`;

const group = (title: string, body: string): string =>
  `<div class="stack">\n<h3 class="heading-3">${title}</h3>\n${body}\n</div>`;

const optionTable = (fields: ApiOptionField[]): string =>
  table(
    ["Option", "Type", "Default", "Description"],
    fields.map((field) => [
      `<code class="code-inline">${escapeHtml(field.name)}</code>${field.optional ? "" : ' <span class="badge">required</span>'}`,
      typeCode(field.type),
      defaultCell(field.defaultValue),
      [
        escapeHtml(field.description),
        field.values?.length
          ? `${field.description ? " " : ""}Values: ${field.values.map((v) => escapeHtml(v)).join(" | ")}.`
          : "",
      ].join(""),
    ]),
  );

const fieldNameCell = (name: string, optional: unknown): string =>
  `<code class="code-inline">${escapeHtml(name)}</code>${optional === false ? ' <span class="badge">required</span>' : ""}`;

const descriptionCell = (description: string, values?: string[]): string =>
  [
    escapeHtml(description ?? ""),
    values?.length ? `Values: ${values.map((v) => escapeHtml(v)).join(" | ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

interface OrderedRow {
  kind: "prop" | "slot" | "event" | "subcomponent";
  field: FrameworkProp | FrameworkSlot | FrameworkEvent | FrameworkSubcomponent;
  tier: number;
  index: number;
}

const orderRows = (
  component: string,
  framework: "react" | "svelte",
  props: FrameworkProp[],
  slots: FrameworkSlot[],
  events: FrameworkEvent[],
  subcomponents: FrameworkSubcomponent[],
): OrderedRow[] => {
  const rows: OrderedRow[] = [];
  let index = 0;
  for (const field of props) {
    rows.push({
      kind: "prop",
      field,
      tier: tierOfProp(component, framework, { ...field, kind: "prop" }),
      index: index++,
    });
  }
  for (const field of slots) {
    rows.push({
      kind: "slot",
      field,
      tier: tierOfProp(component, framework, { ...field, kind: "slot" }),
      index: index++,
    });
  }
  for (const field of events) {
    rows.push({
      kind: "event",
      field,
      tier: tierOfProp(component, framework, { ...field, kind: "event" }),
      index: index++,
    });
  }
  for (const field of subcomponents) {
    rows.push({
      kind: "subcomponent",
      field,
      tier: tierOfProp(component, framework, { ...field, kind: "subcomponent" }),
      index: index++,
    });
  }
  return rows.sort((a, b) => compareFields(a, b) || a.index - b.index);
};

const renderOrderedRow = (row: OrderedRow): string[] => {
  if (row.kind === "prop") {
    const field = row.field as FrameworkProp;
    return [
      fieldNameCell(field.name, field.optional),
      typeCode(field.type ?? ""),
      defaultCell(field.defaultValue),
      descriptionCell(field.description, field.values),
    ];
  }
  if (row.kind === "slot") {
    const field = row.field as FrameworkSlot;
    return [
      fieldNameCell(field.name, field.optional),
      typeCode(field.type ?? ""),
      defaultCell(field.defaultValue ?? "-"),
      escapeHtml(field.description ?? ""),
    ];
  }
  if (row.kind === "event") {
    const field = row.field as FrameworkEvent;
    return [
      fieldNameCell(field.name, field.optional),
      typeCode(field.type ?? ""),
      defaultCell(field.defaultValue ?? "-"),
      escapeHtml(field.description ?? ""),
    ];
  }
  const sub = row.field as FrameworkSubcomponent;
  return [
    fieldNameCell(sub.name, false),
    typeCode(sub.type ?? "Component"),
    defaultCell("-"),
    escapeHtml(sub.description ?? ""),
  ];
};

const propRows = (
  component: string,
  framework: "react" | "svelte",
  props: FrameworkProp[],
): string[][] =>
  orderRows(component, framework, props, [], [], []).map((row) => renderOrderedRow(row));

export const apiSection = (component: string): string => {
  const entry = API.components[component];
  if (!entry) return "";
  const primaryClass = entry.classes.find((c) => c.kind === "Base")?.name ?? entry.classes[0]?.name ?? "";
  const rootElement = ELEMENT_FOR_CLASS[primaryClass];
  const framework = resolveDocsFramework();
  const fwEntry = framework === "vanilla" ? null : FRAMEWORK_DATA[framework].components[component] ?? null;
  const vanillaUsage =
    USAGE_OVERRIDES[component] ??
    (entry.jsApi.some((m) => m.name === "init")
      ? `import { ${component} } from "@nnavales/ui";\n\n${component}.init(document);`
      : rootElement === "input"
        ? `<input class="input" placeholder="Placeholder">`
        : rootElement === "hr"
          ? `<hr class="separator">`
          : rootElement
            ? `<${rootElement} class="${primaryClass}">\n  <!-- ${component} markup -->\n</${rootElement}>`
            : `<div class="${primaryClass}">\n  <!-- ${component} markup -->\n</div>`);
  const chartDocs = fwEntry?.chart ?? entry.chart;
  let usage =
    fwEntry !== null
      ? component === "Toast"
        ? `import { Toast } from "@nnavales/ui/${framework}";\n\nToast.show({ title: "Saved" });`
        : component === "Resizable"
          ? `import { ResizableGroup, ResizablePanel, ResizableHandle } from "@nnavales/ui/${framework}";\n\n<ResizableGroup>\n  <ResizablePanel defaultSize={50}>Panel A</ResizablePanel>\n  <ResizableHandle />\n  <ResizablePanel defaultSize={50}>Panel B</ResizablePanel>\n</ResizableGroup>`
          : fwEntry.cssOnly
            ? framework === "react"
              ? `<div className="${primaryClass}" />`
              : component === "Toc"
                ? `import { Toc } from "@nnavales/ui";\n\nToc.init(document);`
                : `<${rootElement ?? "div"} class="${primaryClass}">\n  <!-- ${component} markup -->\n</${rootElement ?? "div"}>`
            : framework === "svelte"
              ? `<script>\n  import { ${component} } from "@nnavales/ui/svelte";\n</script>\n\n<${component}>\n  Content\n</${component}>`
              : `import { ${component} } from "@nnavales/ui/${framework}";\n\n<${component}>\n  Content\n</${component}>`
      : vanillaUsage;
  let usageLanguage = fwEntry
    ? component === "Toast" || (fwEntry.cssOnly && component === "Toc")
      ? "js"
      : framework === "react"
        ? "jsx"
        : "svelte"
    : component === "Toast" || (entry.jsApi.some((m) => m.name === "init") && !USAGE_OVERRIDES[component])
      ? "js"
      : "html";

  if (component === "Chart" && chartDocs) {
    const exampleConfig = `{
  preset: "bar",
  data: {
    labels: ["Q1", "Q2", "Q3"],
    series: [{ name: "Revenue", data: [42, 58, 71] }],
  },
  title: "Quarterly revenue",
  barWidth: 24,
}`;
    usage = framework === "react"
      ? `import { Chart } from "@nnavales/ui/react";\n\n<Chart\n  config={${exampleConfig}}\n/>`
      : framework === "svelte"
        ? `<script>\n  import { Chart } from "@nnavales/ui/svelte";\n</script>\n\n<Chart\n  config={${exampleConfig}}\n/>`
        : `import { Chart } from "@nnavales/ui";\n\nChart.mount(document.querySelector("#chart"), ${exampleConfig});`;
    usageLanguage = framework === "react" ? "jsx" : framework === "svelte" ? "svelte" : "js";
  }

  const apiSubtitle =
    framework === "vanilla"
      ? "Generated from the vanilla core sources."
      : fwEntry?.cssOnly
        ? `${framework === "react" ? "React" : "Svelte"} usage with library classes. Core tables below come from the vanilla sources.`
        : framework === "react"
          ? "Generated from the React port types. Core tables below come from the vanilla sources."
          : "Generated from the Svelte port types. Core tables below come from the vanilla sources.";

  const header: string[] = [
    `<h2 class="heading-2" id="api">API</h2>`,
    `<p class="caption">${escapeHtml(apiSubtitle)}</p>`,
    codeBlockMarkup(usage, usageLanguage),
  ];

  const groups: string[] = [];
  const tableHead = ["Name", "Type", "Default", "Description"];

  if (framework !== "vanilla" && fwEntry) {
    const subcomponents = fwEntry.subcomponents ?? [];
    const rows = orderRows(
      component,
      framework,
      fwEntry.props ?? [],
      fwEntry.slots ?? [],
      fwEntry.events ?? [],
      subcomponents,
    );
    const subRows = rows.filter((row) => row.kind === "subcomponent");
    const normalRows = rows.filter((row) => row.kind !== "subcomponent");

    if (subRows.length) {
      const earlyRows = normalRows.filter((row) => row.tier <= PROP_TIERS.children);
      const lateRows = normalRows.filter((row) => row.tier > PROP_TIERS.children);
      if (earlyRows.length) {
        groups.push(group("Props", table(tableHead, earlyRows.map(renderOrderedRow))));
      }
      const blocks = subRows.map((row) => {
        const sub = row.field as FrameworkSubcomponent;
        const subPropRows = propRows(component, framework, sub.props ?? []);
        return `<div class="stack">\n<p class="body"><strong>${escapeHtml(sub.name)}</strong> <span class="badge">Component</span> <span class="caption">${escapeHtml(sub.description)}</span></p>\n${subPropRows.length ? table(tableHead, subPropRows) : ""}\n</div>`;
      });
      groups.push(group("Children and subcomponents", blocks.join("\n")));
      if (lateRows.length) {
        groups.push(group("Advanced props and events", table(tableHead, lateRows.map(renderOrderedRow))));
      }
    } else if (normalRows.length) {
      groups.push(group("Props", table(tableHead, normalRows.map(renderOrderedRow))));
    }
  }

  if (framework === "vanilla") {
    if (component !== "Chart" && entry.options.length) {
      groups.push(group("Options", optionTable(entry.options)));
    }
  }

  if (component === "Chart" && chartDocs) {
    const geometryNames = new Set(chartDocs.geometry.map((field) => field.name));
    const optionRows = optionTable(chartDocs.config.filter((field) => !geometryNames.has(field.name)));
    groups.push(group("Chart options", optionRows));

    const geometryRows = chartDocs.geometry.map((field) => [
      `<code class="code-inline">${escapeHtml(field.name)}</code>`,
      typeCode(field.type),
      escapeHtml(field.description),
      field.appliesTo.map((id) => `<code class="code-inline">${escapeHtml(id)}</code>`).join(" "),
    ]);
    groups.push(group("Geometry options", table(["Option", "Type", "Description", "Presets"], geometryRows)));

    for (const presetGroup of chartDocs.groups) {
      const presets = chartDocs.presets.filter((preset) => preset.group === presetGroup.id);
      if (!presets.length) continue;
      const presetRows = presets.map((preset) => {
        const data = preset.data.map((field) =>
          `<div class="stack"><code class="code-inline">${escapeHtml(field.name)}${field.optional ? "?" : ""}: ${escapeHtml(field.type)}</code><span class="caption">${escapeHtml(field.description)}</span></div>`
        ).join("");
        return [
          `<code class="code-inline">${escapeHtml(preset.id)}</code><br><strong>${escapeHtml(preset.title)}</strong><br><span class="caption">${escapeHtml(preset.example)}</span>`,
          data,
          preset.geometry.length
            ? preset.geometry.map((key) => `<code class="code-inline">${escapeHtml(key)}</code>`).join(" ")
            : "-",
          escapeHtml(preset.description),
        ];
      });
      groups.push(group(
        `${presetGroup.title} presets`,
        `<p class="caption">${escapeHtml(presetGroup.description)}</p>\n${table(["Preset", "Data", "Geometry", "Description"], presetRows)}`,
      ));
    }
  }

  if (framework === "vanilla") {
    if (entry.jsApi.length) {
      const methodRows = entry.jsApi.map((method) => [
        `<code class="code-inline">${escapeHtml(method.name)}</code>`,
        typeCode(method.type ?? ""),
        escapeHtml(method.description ?? ""),
      ]);
      groups.push(group("Methods", table(["Method", "Signature", "Description"], methodRows)));
    }
    if (entry.coreEvents.length) {
      const eventRows = entry.coreEvents.map((name) => [
        `<code class="code-inline">${escapeHtml(name)}</code>`,
        `<span class="caption">Custom event dispatched from the component element.</span>`,
      ]);
      groups.push(group("Events", table(["Event", "Description"], eventRows)));
    }
  }

  if (entry.classes.length && (framework === "vanilla" || !CLASS_TABLE_EXEMPTIONS.has(component))) {
    const classRows = entry.classes.map((entryClass) => [
      `<code class="code-inline">.${escapeHtml(entryClass.name)}</code>`,
      typeCode("class"),
      defaultCell("-"),
      escapeHtml(entryClass.description),
    ]);
    groups.push(group("CSS classes", table(tableHead, classRows)));
  }

  if (entry.dataAttributes.length) {
    const attrRows = entry.dataAttributes.map((attr) => [
      `<code class="code-inline">${escapeHtml(attr.name)}</code>`,
      typeCode("attribute"),
      defaultCell(attr.defaultValue),
      attr.values.length ? `Values: ${attr.values.map((v) => escapeHtml(v)).join(" | ")}` : "",
    ]);
    groups.push(group("Data attributes", table(tableHead, attrRows)));
  }

  const excludedVars = framework === "vanilla" ? {} : CORE_TABLE_EXCLUSIONS[component] ?? {};
  const vars = entry.cssVars.filter((cssVar) => !(cssVar.name in excludedVars));
  if (vars.length) {
    const varRows = vars.map((cssVar) => [
      `<code class="code-inline">${escapeHtml(cssVar.name)}</code>`,
      typeCode("CSS var"),
      defaultCell(cssVar.value),
      "",
    ]);
    groups.push(group("CSS variables", table(tableHead, varRows)));
  }

  return `<div class="stack stack-gap-8">\n<div class="stack stack-gap-4">\n${header.join("\n")}\n</div>${groups.length ? `\n<div class="stack stack-gap-8">\n${groups.join("\n")}\n</div>` : ""}\n</div>`;
};
