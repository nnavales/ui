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
  const usage =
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
            : `import { ${component} } from "ui-library/${framework}";\n\n<${component}>\n  Content\n</${component}>`
      : vanillaUsage;
  const usageLanguage = fwEntry
    ? component === "Toast" || (fwEntry.cssOnly && component === "Toc")
      ? "js"
      : framework === "react"
        ? "jsx"
        : "svelte"
    : entry.jsApi.some((m) => m.name === "init") && !USAGE_OVERRIDES[component]
      ? "js"
      : "html";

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
    Stack: [{ name: "gap", type: "style token", defaultValue: "spacing-2", description: "Optional gap. Use any spacing token." }],
    Center: [],
    Grid: [{ name: "gap", type: "style token", defaultValue: "spacing-4", description: "Optional gap. Use any spacing token." }],
    Cluster: [{ name: "gap", type: "style token", defaultValue: "spacing-2", description: "Optional gap. Use any spacing token." }],
    Container: [],
  };


  if (fwEntry) {
    const visibleProps = fwEntry.props.filter((field) => !["controller", "className", "class"].includes(field.name));
    let simpleSlots = fwEntry.slots.filter((slot) => slot.name === "children");
    const namedSlots = fwEntry.slots.filter((slot) => slot.name !== "children");
    if (framework === "svelte" && simpleSlots.length === 0 && namedSlots.length === 0) {
      const reactChildren = FRAMEWORK_DATA.react.components[component]?.slots?.find((slot) => slot.name === "children");
      if (reactChildren) {
        simpleSlots = [{ name: "children", type: "Snippet" }];
      }
    }
    const hasEngine = entry.jsApi.length > 0 || entry.controllerApi.length > 0;
    const mergeSlotsIntoProps =
      namedSlots.length === 0 &&
      simpleSlots.length > 0 &&
      fwEntry.events.length === 0 &&
      !fwEntry.controller &&
      !hasEngine;

    if (visibleProps.length || (mergeSlotsIntoProps && simpleSlots.length)) {
      const rows = visibleProps.map((field) => [
        `<code class="code-inline">${escapeHtml(field.name)}</code>${field.optional ? "" : ' <span class="badge">required</span>'}`,
        typeCode(field.type ?? ""),
        defaultCell(field.defaultValue),
        escapeHtml(field.description ?? ""),
      ]);
      if (mergeSlotsIntoProps) {
        for (const slot of simpleSlots) {
          rows.push([
            `<code class="code-inline">${escapeHtml(slot.name)}</code>`,
            typeCode(slot.type),
            defaultCell("-"),
            "Content rendered inside the component.",
          ]);
        }
      }
      groups.push(group("Props", table(["Name", "Type", "Default", "Description"], rows)));
    }
    if (fwEntry.events.length) {
      groups.push(
        group(
          "Events",
          table(
            ["Event", "Type", "Description"],
            fwEntry.events.map((event) => [
              `<code class="code-inline">${escapeHtml(event.name)}</code>`,
              typeCode(event.type ?? ""),
              escapeHtml(event.description ?? ""),
            ]),
          ),
        ),
      );
    }
    if (namedSlots.length || ((fwEntry.slots.length || simpleSlots.length) && !mergeSlotsIntoProps)) {
      const slotsToShow = mergeSlotsIntoProps ? namedSlots : (fwEntry.slots.length ? fwEntry.slots : simpleSlots);
      if (slotsToShow.length) {
        groups.push(
          group(
            "Slots",
            table(
              ["Slot", "Type"],
              slotsToShow.map((slot) => [
                `<code class="code-inline">${escapeHtml(slot.name)}</code>`,
                typeCode(slot.type),
              ]),
            ),
          ),
        );
      }
    }
    if (framework === "react" && !fwEntry.cssOnly && hasEngine) {
      groups.push(group("Ref", `<p class="detail">The ref exposes the engine controller.</p>`));
    } else if (fwEntry.controller && hasEngine) {
      groups.push(group("Controller", `<p class="detail">Bind the controller with bind:controller.</p>`));
    }
  }

  if (entry.options.length) {
    groups.push(group("Options", optionTable(entry.options)));
  }

  for (const [typeName, fields] of Object.entries(entry.nestedOptions)) {
    if (fields.length) groups.push(group(`${typeName} fields`, optionTable(fields)));
  }

  if (entry.dataAttributes.length) {
    groups.push(
      group(
        "Attributes",
        table(
          ["Attribute", "Values", "Default"],
          entry.dataAttributes.map((attr) => [
            `<code class="code-inline">${escapeHtml(attr.name)}</code>`,
            attr.values.length
              ? attr.values.map((v) => `<code class="code-inline">${escapeHtml(v)}</code>`).join(" ")
              : "-",
            defaultCell(attr.defaultValue),
          ]),
        ),
      ),
    );
  }

  if (framework === "vanilla" && (entry.classes.length || (vanillaProps[component]?.length ?? 0) > 0)) {
    const classRows = entry.classes
      .filter((entryClass) => ["Base", "Size", "Variant", "Layout"].includes(entryClass.kind))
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
    const rows = [...classRows, ...propRows];
    if (rows.length) groups.push(group("Props", table(["Name", "Type", "Default", "Description"], rows)));
  }

  if (entry.cssVars.length) {
    groups.push(
      group(
        "CSS variables",
        table(
          ["Variable", "Value"],
          entry.cssVars.map((cssVar) => [
            `<code class="code-inline">${escapeHtml(cssVar.name)}</code>`,
            `<code class="code-inline">${escapeHtml(cssVar.value)}</code>`,
          ]),
        ),
      ),
    );
  }

  if (entry.coreEvents.length) {
    groups.push(
      group(
        fwEntry ? "Core events" : "Events",
        table(
          ["Event", "Detail", "Detail fields"],
          entry.coreEvents.map((name) => {
            const detail = detailForEvent(name, entry.detailTypes);
            const fields = detail ? entry.detailFields[detail] ?? [] : [];
            return [
              `<code class="code-inline">${escapeHtml(name)}</code>`,
              detail ? `<code class="code-inline">${escapeHtml(detail)}</code>` : "-",
              fields.length
                ? fields
                    .map(
                      (f) =>
                        `<code class="code-inline">${escapeHtml(f.name)}${f.optional ? "?" : ""}: ${escapeHtml(f.type)}</code>`,
                    )
                    .join(" ")
                : "-",
            ];
          }),
        ),
      ),
    );
  }

  if (entry.jsApi.length) {
    groups.push(
      group(
        "JS API",
        table(
          ["Member", "Type"],
          entry.jsApi.map((member) => [
            `<code class="code-inline">${escapeHtml(member.name)}</code>`,
            typeCode(member.type),
          ]),
        ),
      ),
    );
  }

  if (entry.controllerApi.length) {
    groups.push(
      group(
        "Controller API",
        `<p class="detail">Methods on the controller returned by init and of.</p>\n${table(
          ["Member", "Type"],
          entry.controllerApi.map((member) => [
            `<code class="code-inline">${escapeHtml(member.name)}</code>`,
            typeCode(member.type),
          ]),
        )}`,
      ),
    );
  }

  return `<div class="stack" style="gap: var(--spacing-8)">\n<div class="stack" style="gap: var(--spacing-4)">\n${header.join("\n")}\n</div>${groups.length ? `\n<div class="stack" style="gap: var(--spacing-8)">\n${groups.join("\n")}\n</div>` : ""}\n</div>`;
};
