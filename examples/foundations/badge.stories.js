import { icon as svgIcon } from "../icons.js";

const icon = (name) => svgIcon(name).outerHTML;

const cell = (title, node) => {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  wrap.style.gap = "var(--spacing-2)";
  wrap.style.alignItems = "flex-start";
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

const badge = ({ label = "Badge", cls = "", style = "", html = "" } = {}) => {
  const el = document.createElement("span");
  el.className = `badge${cls ? " " + cls : ""}`;
  if (style) el.setAttribute("style", style);
  if (html) el.innerHTML = html;
  else el.textContent = label;
  return el;
};

export default {
  title: "Foundations/Badge",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 120)";

    const examples = document.createElement("div");
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(calc(var(--u) * 40), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const link = document.createElement("a");
    link.className = "badge";
    link.href = "#";
    link.textContent = "Hoverable badge";

    examples.append(
      cell("Default", badge({ label: "Badge" })),
      cell("Custom", badge({ label: "Custom", cls: "badge-custom", style: "color:var(--success)" })),
      cell("With icon", badge({ html: `${icon("demo")}<span>Verified</span>` })),
      cell("Icon end", badge({ html: `<span>Next</span>${icon("demo")}` })),
      cell("Icon only", badge({ html: icon("demo") })),
      cell("Anchor hover", link),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Badge es CSS-only. Usa <code>var(--edge)</code> como borde.</p>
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
              ${apiRow("Base", "badge", "Etiqueta base.")}
              ${apiRow("Variante", "badge-custom", "Usa <code>currentColor</code> para color custom.")}
              ${apiRow("Layout", "svg + contenido", "Icono al inicio/final según orden en markup.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
