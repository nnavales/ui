import { Resizable } from "ui-library";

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

const panel = (label, size) =>
  `<div class="resizable-panel cluster" data-default-size="${size}" style="padding:calc(var(--u) * 4);justify-content:center;align-items:center">${label}</div>`;

const handle = () => '<div class="resizable-handle resizable-handle-visible"></div>';

const resizable = ({ vertical = false } = {}) => {
  const root = document.createElement("div");
  root.className = `resizable-group${vertical ? " resizable-vertical" : ""}`;
  root.style.height = vertical ? "calc(var(--u) * 65)" : "calc(var(--u) * 45)";
  root.innerHTML = `${panel("One", 35)}${handle()}${panel("Two", 65)}`;
  return root;
};

export default {
  title: "Forms/Resizable",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 160)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 4)";

    examples.append(
      cell("Horizontal", resizable()),
      cell("Vertical", resizable({ vertical: true })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Paneles redimensionables por pointer o teclado.</p>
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
              ${apiRow("Base", "resizable-group / resizable-panel / resizable-handle", "Estructura.")}
              ${apiRow("Orientación", "resizable-vertical", "Layout vertical.")}
              ${apiRow("Tamaño inicial", "data-default-size", "Porcentaje inicial del panel.")}
              ${apiRow("Handle visible", "resizable-handle-visible", "Muestra el grip.")}
              ${apiRow("JS", "Resizable.init/of/destroy", "Ciclo de vida.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Resizable.init(root);
    return root;
  },
};
