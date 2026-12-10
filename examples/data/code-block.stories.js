import { CodeBlock } from "ui-library";

const cell = (title, node) => {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  wrap.style.gap = "var(--spacing-2)";
  const label = document.createElement("span");
  label.className = "caption";
  label.textContent = title;
  wrap.append(label, node);
  return wrap;
};

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

function createBlock({ filename, language, lines, collapsedHeight, lineNumbers = false, noHeader = false, highlight = "" }) {
  const block = document.createElement("div");
  block.className =
    "code-block" + (lineNumbers ? " line-numbers" : "") + (noHeader ? " no-header" : "");
  if (collapsedHeight) block.style.setProperty("--code-block-collapsed-height", `${collapsedHeight}px`);

  const copy = document.createElement("button");
  copy.className = "code-block-copy";
  copy.type = "button";

  const pre = document.createElement("pre");
  pre.className = "code-block-content";
  const code = document.createElement("code");
  code.className = "language-" + language;
  code.textContent = lines.join("\n");
  pre.appendChild(code);
  if (highlight) {
    const band = document.createElement("div");
    band.className = "line-highlight";
    band.dataset.line = highlight;
    pre.insertBefore(band, code);
  }

  if (noHeader) {
    block.append(copy, pre);
    return block;
  }

  const header = document.createElement("div");
  header.className = "code-block-header";
  const name = document.createElement("span");
  name.className = "code-block-filename";
  name.textContent = filename;
  header.append(name, copy);
  block.append(header, pre);
  return block;
}

export default {
  title: "Data/CodeBlock",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.width = "100%";
    root.style.minWidth = "0";
    root.style.boxSizing = "border-box";
    root.style.maxWidth = "calc(var(--u) * 180)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.minWidth = "0";

    examples.append(
      cell("JavaScript", createBlock({
        filename: "totals.js",
        language: "js",
        lines: ["const prices = [12, 19, 14, 23];", "const total = prices.reduce((sum, n) => sum + n, 0);", 'console.log("Total:", total);'],
      })),
      cell("No header", createBlock({
        language: "js",
        noHeader: true,
        lines: ["window.MathJax = {", "  loader: { load: ['ui/safe'] },", "  svg: { fontCache: 'none' },", "};"],
      })),
      cell("Diff", createBlock({
        filename: "fix.patch",
        language: "diff",
        lines: ["- const total = prices.reduce((sum, n) => sum + n, 0);", "+ const total = prices.reduce((sum, n) => sum + n, 0) ?? 0;", " return total;"],
      })),
      cell("Collapsed", createBlock({
        filename: "long-file.js",
        language: "js",
        collapsedHeight: 88,
        lines: ["// A long file with a collapsed preview.", "const config = { retries: 3, timeout: 5000 };", "const cache = new Map();", "function get(key) {", "  if (cache.has(key)) return cache.get(key);", "  const value = load(key);", "  cache.set(key, value);", "  return value;", "}", "function load(key) {", "  return fetch('/api/' + key, config).then((r) => r.json());", "}"],
      })),
      cell("Line numbers + highlight", createBlock({
        filename: "highlight.js",
        language: "js",
        lineNumbers: true,
        highlight: "2-3",
        lines: ["const prices = [12, 19, 14, 23];", "const total = prices.reduce((sum, n) => sum + n, 0);", 'console.log("Total:", total);'],
      })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Bloque de código con Prism opcional, copy, líneas, highlight y colapso.</p>
        <div style="overflow:auto">
          <table style="width:100%;border-collapse:collapse;font-size:var(--text-xs)">
            <thead>
              <tr>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Tipo</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Valor</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Uso</th>
              </tr>
            </thead>
            <tbody>
              ${apiRow("Base", "code-block", "Contenedor.")}
              ${apiRow("Hijos", "code-block-header/filename/copy/content", "Estructura interna.")}
              ${apiRow("Opciones", "line-numbers, no-header, --code-block-collapsed-height, .line-highlight[data-line]", "Números, sin header (copy flotante), colapso y highlight.")}
              ${apiRow("JS", "CodeBlock.init/of/destroy", "Resalta, copy, líneas y colapso.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    CodeBlock.init(root);
    return root;
  },
};
