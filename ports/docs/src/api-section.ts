import apiData from "./api.json";
import { codeBlockMarkup, escapeHtml } from "./preview.ts";

export interface ApiComponent {
  name: string;
  description: string;
  jsApi: { name: string; type: string }[];
  controllerApi: { name: string; type: string }[];
  coreEvents: string[];
  detailTypes: string[];
  tokensUsed: string[];
  cssClasses: string[];
  dataAttributes: string[];
  cssVars: string[];
}

export const API = apiData as {
  version: string;
  components: Record<string, ApiComponent>;
  tokens: { name: string; value: string }[];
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
  const usage = entry.jsApi.some((m) => m.name === "init")
    ? `import { ${component} } from "ui-library";\n\n${component}.init(document);`
    : `<div class="${entry.cssClasses[0] ?? ""}">\n  <!-- ${component} markup -->\n</div>`;

  const header: string[] = [
    `<h2 class="heading-2" id="api">API</h2>`,
    `<p class="detail">Generated from the vanilla core sources.</p>`,
    `<h3 class="heading-3">${escapeHtml(component)}</h3>`,
    entry.description ? `<p class="body">${escapeHtml(entry.description)}</p>` : "",
    codeBlockMarkup(usage, "js"),
  ];

  const group = (title: string, body: string): string =>
    `<div class="stack">\n<h3 class="heading-3">${title}</h3>\n${body}\n</div>`;

  const groups: string[] = [];

  if (entry.coreEvents.length) {
    groups.push(
      group(
        "Events",
        table(
          ["Event", "Detail"],
          entry.coreEvents.map((name) => {
            const detail = detailForEvent(name, entry.detailTypes);
            return [
              `<code class="code-inline">${escapeHtml(name)}</code>`,
              detail ? `<code class="code-inline">${escapeHtml(detail)}</code>` : "-",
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

  if (entry.dataAttributes.length) {
    groups.push(
      group(
        "Data attributes",
        table(
          ["Attribute"],
          entry.dataAttributes.map((name) => [`<code class="code-inline">${escapeHtml(name)}</code>`]),
        ),
      ),
    );
  }

  if (entry.cssVars.length) {
    groups.push(
      group(
        "CSS variables",
        table(
          ["Variable"],
          entry.cssVars.map((name) => [`<code class="code-inline">${escapeHtml(name)}</code>`]),
        ),
      ),
    );
  }

  if (entry.cssClasses.length) {
    groups.push(
      group(
        "Markup classes",
        table(
          ["Class"],
          entry.cssClasses.map((name) => [`<code class="code-inline">.${escapeHtml(name)}</code>`]),
        ),
      ),
    );
  }

  return `<div class="stack stack-lg">\n<div class="stack stack-md">\n${header.join("\n")}\n</div>${groups.length ? `\n<div class="stack stack-lg">\n${groups.join("\n")}\n</div>` : ""}\n</div>`;
};

export const accessibilitySection = (lines: readonly string[]): string => `
<h2 class="heading-2" id="accessibility">Accessibility</h2>
${lines.map((line) => `<p class="body">${escapeHtml(line)}</p>`).join("\n")}`;

export const tokensSection = (component: string): string => {
  const entry = API.components[component];
  const tokens = entry?.tokensUsed ?? [];
  return `
<h2 class="heading-2" id="tokens-used">Tokens used</h2>
<div class="cluster">
  ${
    tokens.length
      ? tokens.map((name) => `<span class="chip">${escapeHtml(name)}</span>`).join(" ")
      : `<span class="caption">No design tokens consumed directly.</span>`
  }
</div>`;
};
