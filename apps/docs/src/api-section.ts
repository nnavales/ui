import apiData from "./api.json";
import reactData from "./api-react.json";
import svelteData from "./api-svelte.json";
import { codeBlockMarkup, escapeHtml } from "./preview.ts";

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
  jsApi: { name: string; type: string }[];
  controllerApi: { name: string; type: string }[];
  options: ApiOptionField[];
  nestedOptions: Record<string, ApiOptionField[]>;
  detailFields: Record<string, ApiOptionField[]>;
  coreEvents: string[];
  detailTypes: string[];
  tokensUsed: string[];
  cssClasses: string[];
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
}

interface FrameworkEntry {
  props: FrameworkProp[];
  events: { name: string; type: string; description: string }[];
  slots: { name: string; type: string }[];
  controller?: boolean;
  cssOnly?: boolean;
  chart?: ChartDocs;
}

const FRAMEWORK_DATA: Record<"react" | "svelte", { components: Record<string, FrameworkEntry> }> = {
  react: reactData as { components: Record<string, FrameworkEntry> },
  svelte: svelteData as { components: Record<string, FrameworkEntry> },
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

const KIND_BADGES: Record<string, string> = {
  Base: "badge",
  Size: "badge",
  Variant: "badge",
  Layout: "badge badge-custom",
  State: "badge",
  Part: "badge",
};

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
  Label: `<label class="label" for="email">Email</label>\n<input class="input" id="email" type="email">`,
  Field: `<div class="field">\n  <div class="field-content">\n    <label class="field-title" for="email">Email</label>\n    <input class="input" id="email" type="email">\n    <p class="field-error">Error message</p>\n  </div>\n</div>`,
  Textarea: `<textarea class="textarea" placeholder="Write a message..." aria-label="Message"></textarea>`,
  Breadcrumb: `<nav class="breadcrumb" aria-label="Breadcrumb">\n  <ol class="breadcrumb-list">\n    <li><a class="breadcrumb-link" href="#">Home</a></li>\n    <li><a class="breadcrumb-current" aria-current="page">Library</a></li>\n  </ol>\n</nav>`,
  Item: `<a class="item item-link" href="#">\n  <!-- Item markup -->\n</a>`,
};

const detailForEvent = (eventName: string, detailTypes: string[]): string | undefined =>
  detailTypes.find(
    (type) => type.replace(/Detail$/, "").toLowerCase() === eventName.replace(/[^a-z]/gi, "").toLowerCase(),
  );

const table = (head: string[], rows: string[][]): string => `
<div class="table-scroll" tabindex="0" role="region" aria-label="API table">
  <table class="table">
    <thead class="table-header"><tr class="table-row">${head.map((h) => `<th class="table-head" scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>
      ${rows.map((row) => `<tr class="table-row">${row.map((cell) => `<td class="table-cell">${cell}</td>`).join("")}</tr>`).join("")}
    </tbody>
  </table>
</div>`;

export const apiSection = (component: string): string => {
  const entry = API.components[component];
  if (!entry) return "";
  const primaryClass = entry.classes.find((c) => c.kind === "Base")?.name ?? entry.cssClasses[0] ?? "";
  const rootElement = ELEMENT_FOR_CLASS[primaryClass];
  const framework = resolveDocsFramework();
  const fwEntry = framework === "vanilla" ? null : FRAMEWORK_DATA[framework].components[component] ?? null;
  const vanillaUsage =
    USAGE_OVERRIDES[component] ??
    (entry.jsApi.some((m) => m.name === "init")
      ? `import { ${component} } from "ui-library";\n\n${component}.init(document);`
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
        ? `import { Toast } from "ui-library/${framework}";\n\nToast.show({ title: "Saved" });`
        : component === "Resizable"
          ? `import { ResizableGroup, ResizablePanel, ResizableHandle } from "ui-library/${framework}";\n\n<ResizableGroup>\n  <ResizablePanel defaultSize={50}>Panel A</ResizablePanel>\n  <ResizableHandle />\n  <ResizablePanel defaultSize={50}>Panel B</ResizablePanel>\n</ResizableGroup>`
          : fwEntry.cssOnly
            ? framework === "react"
              ? `<div className="${primaryClass}" />`
              : component === "Toc"
                ? `import { Toc } from "ui-library";\n\nToc.init(document);`
                : `<${rootElement ?? "div"} class="${primaryClass}">\n  <!-- ${component} markup -->\n</${rootElement ?? "div"}>`
            : framework === "svelte"
              ? `<script>\n  import { ${component} } from "ui-library/svelte";\n</script>\n\n<${component}>\n  Content\n</${component}>`
              : `import { ${component} } from "ui-library/${framework}";\n\n<${component}>\n  Content\n</${component}>`
      : vanillaUsage;
  let usageLanguage = fwEntry
    ? component === "Toast" || (fwEntry.cssOnly && component === "Toc")
      ? "js"
      : framework === "react"
        ? "jsx"
        : "svelte"
    : entry.jsApi.some((m) => m.name === "init") && !USAGE_OVERRIDES[component]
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
      ? `import { Chart } from "ui-library/react";\n\n<Chart\n  config={${exampleConfig}}\n/>`
      : framework === "svelte"
        ? `<script>\n  import { Chart } from "ui-library/svelte";\n</script>\n\n<Chart\n  config={${exampleConfig}}\n/>`
        : `import { Chart } from "ui-library";\n\nChart.mount(document.querySelector("#chart"), ${exampleConfig});`;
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
          field.values.length
            ? `${field.description ? " " : ""}Values: ${field.values.map((v) => escapeHtml(v)).join(" | ")}.`
            : "",
        ].join(""),
      ]),
    );

  const groups: string[] = [];

  const vanillaProps: Record<string, { name: string; type: string; defaultValue: string; description: string }[]> = {
    Stack: [],
    Center: [],
    Grid: [],
    Cluster: [],
    Container: [],
  };


  const mainRows: string[][] = [];

  if (fwEntry) {
    const visibleProps = fwEntry.props.filter((field) => !["controller", "className", "class"].includes(field.name));
    let simpleSlots = fwEntry.slots.filter((slot) => slot.name === "children");
    const namedSlots = fwEntry.slots.filter((slot) => slot.name !== "children");
    if (framework === "svelte" && simpleSlots.length === 0) {
      const reactChildren = FRAMEWORK_DATA.react.components[component]?.slots?.find((slot) => slot.name === "children");
      if (reactChildren) simpleSlots = [{ name: "children", type: "Snippet" }];
    }
    for (const field of visibleProps) {
      const desc = [
        escapeHtml(field.description ?? ""),
        field.values?.length ? `Values: ${field.values.map((v) => escapeHtml(v)).join(" | ")}.` : "",
      ].filter(Boolean).join(" ");
      mainRows.push([
        `<code class="code-inline">${escapeHtml(field.name)}</code>${field.optional ? "" : ' <span class="badge">required</span>'}`,
        typeCode(field.type ?? ""),
        defaultCell(field.defaultValue),
        desc,
      ]);
    }
    for (const slot of namedSlots as any[]) {
      const desc = slot.description || (slot.name === "title" ? "Title content."
        : slot.name === "icon" ? "Icon content."
        : slot.name === "description" ? "Description content."
        : slot.name === "media" ? "Media/icon content."
        : "Named slot.");
      mainRows.push([
        `<code class="code-inline">${escapeHtml(slot.name)}</code>`,
        typeCode(slot.type),
        defaultCell("-"),
        desc,
      ]);
    }
    for (const slot of simpleSlots) {
      const childDesc = component === "Empty" ? "Actions rendered below the description."
        : "Content rendered inside the component.";
      mainRows.push([
        `<code class="code-inline">${escapeHtml(slot.name)}</code>`,
        typeCode(slot.type),
        defaultCell("-"),
        childDesc,
      ]);
    }
    for (const event of fwEntry.events) {
      mainRows.push([
        `<code class="code-inline">${escapeHtml(event.name)}</code>`,
        typeCode(event.type ?? "event"),
        defaultCell("-"),
        escapeHtml(event.description ?? ""),
      ]);
    }
  }

  if (framework === "vanilla") {
    const kindOrder = ["Base", "Variant", "Size", "Layout", "Part", "State"];
    const sizeOrder = ["sm", "md", "lg"];
    const classRows = entry.classes
      .filter((entryClass) => ["Base", "Size", "Variant", "Layout", "Part"].includes(entryClass.kind))
      .slice()
      .sort((a, b) => {
        const ka = kindOrder.indexOf(a.kind);
        const kb = kindOrder.indexOf(b.kind);
        if (ka !== kb) return (ka === -1 ? 99 : ka) - (kb === -1 ? 99 : kb);
        if (a.kind === "Size") {
          const sa = sizeOrder.findIndex((s) => a.name.endsWith(`-${s}`));
          const sb = sizeOrder.findIndex((s) => b.name.endsWith(`-${s}`));
          return (sa === -1 ? 99 : sa) - (sb === -1 ? 99 : sb);
        }
        return 0;
      })
      .map((entryClass) => [
        `<code class="code-inline">.${escapeHtml(entryClass.name)}</code>`,
        typeCode("class"),
        defaultCell("-"),
        escapeHtml(entryClass.description),
      ]);
    const propRows = (vanillaProps[component] ?? []).map((r) => [
      `<code class="code-inline">${escapeHtml(r.name)}</code>`,
      typeCode(r.type),
      defaultCell(r.defaultValue),
      escapeHtml(r.description),
    ]);
    mainRows.push(...classRows, ...propRows);
  }

  if (framework === "vanilla") {
    for (const attr of entry.dataAttributes) {
      mainRows.push([
        `<code class="code-inline">${escapeHtml(attr.name)}</code>`,
        typeCode("attribute"),
        defaultCell(attr.defaultValue),
        attr.values.length ? `Values: ${attr.values.join(" | ")}` : "",
      ]);
    }
  }

  if (framework === "vanilla") {
    for (const cssVar of entry.cssVars) {
      mainRows.push([
        `<code class="code-inline">${escapeHtml(cssVar.name)}</code>`,
        typeCode("CSS var"),
        defaultCell(cssVar.value),
        "",
      ]);
    }
  }

  if (framework === "vanilla") {
    const skipOptions = new Set(["Select", "Calendar", "Combobox"]);
    const skipNested = new Set(["Select", "Calendar", "Combobox"]);
    if (!skipOptions.has(component)) {
    for (const field of entry.options) {
      if (mainRows.some((r) => r[0]?.includes(`>${escapeHtml(field.name)}<`))) continue;
      mainRows.push([
        `<code class="code-inline">${escapeHtml(field.name)}</code>${field.optional ? "" : ' <span class="badge">required</span>'}`,
        typeCode(field.type),
        defaultCell(field.defaultValue),
        [escapeHtml(field.description), field.values.length ? `Values: ${field.values.map((v) => escapeHtml(v)).join(" | ")}.` : ""].filter(Boolean).join(" "),
      ]);
    }
    }
    if (!skipNested.has(component)) {
    for (const [typeName, fields] of Object.entries(entry.nestedOptions)) {
      for (const field of fields) {
        if (mainRows.some((r) => r[0]?.includes(`>${escapeHtml(field.name)}<`))) continue;
        mainRows.push([
          `<code class="code-inline">${escapeHtml(field.name)}</code>`,
          typeCode(field.type),
          defaultCell(field.defaultValue),
          [escapeHtml(field.description), field.values.length ? `Values: ${field.values.map((v) => escapeHtml(v)).join(" | ")}.` : ""].filter(Boolean).join(" "),
        ]);
      }
    }
    }
  }

  if (mainRows.length) groups.push(group("Props", table(["Name", "Type", "Default", "Description"], mainRows)));

  if (component === "Chart" && chartDocs) {
    const knownNames = new Set(mainRows.map((row) => /<code class="code-inline">([^<]+)<\/code>/.exec(row[0] ?? "")?.[1]).filter(Boolean));
    const optionRows = chartDocs.config
      .filter((field) => !knownNames.has(field.name))
      .map((field) => [
        `<code class="code-inline">${escapeHtml(field.name)}</code>${field.optional ? "" : ' <span class="badge">required</span>'}`,
        typeCode(field.type),
        defaultCell(field.defaultValue),
        escapeHtml(field.description),
      ]);
    if (optionRows.length) {
      groups.push(group("Chart options", table(["Option", "Type", "Default", "Description"], optionRows)));
    }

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

  if (component === "Field" && framework !== "vanilla") {
    const fgRows = [[
      `<code class="code-inline">children</code>`,
      typeCode(framework === "react" ? "ReactNode" : "Snippet"),
      defaultCell("-"),
      "Fields rendered inside the group.",
    ]];
    groups.push(group("FieldGroup", table(["Name", "Type", "Default", "Description"], fgRows)));
  }

  return `<div class="stack stack-gap-8">\n<div class="stack stack-gap-4">\n${header.join("\n")}\n</div>${groups.length ? `\n<div class="stack stack-gap-8">\n${groups.join("\n")}\n</div>` : ""}\n</div>`;
};
