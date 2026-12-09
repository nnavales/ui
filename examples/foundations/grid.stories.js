import { view } from "../view.js";

const tiles = (count) =>
  Array.from(
    { length: count },
    (_, index) =>
      `<div style="padding:calc(var(--u) * 4);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius)">Tile ${index + 1}</div>`,
  ).join("");

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);width:100%">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Grid",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Wide (auto-fit columns)", `<div class="grid">${tiles(6)}</div>`),
      cell("Custom minimum", `<div class="grid" style="--grid-min:calc(var(--u) * 80)">${tiles(4)}</div>`),
      cell("Cards (maximum four columns)", `<div class="grid-cards">${tiles(8)}</div>`),
      cell("Narrow (single column)", `<div style="width:calc(var(--u) * 75);max-width:100%"><div class="grid">${tiles(3)}</div></div>`),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Grid es una primitiva de layout CSS-only (utility) con columnas responsivas intrínsecas, sin breakpoints.</p>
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
              ${apiRow("Base", "grid", "Grid con <code>auto-fit</code> y <code>minmax(min(var(--grid-min, calc(var(--u) * 60)), 100%), 1fr)</code>.")}
              ${apiRow("Cards", "grid-cards", "Grid responsive con máximo 4 columnas.")}
              ${apiRow("Prop", "--grid-min", "Ancho mínimo por track. Default <code>calc(var(--u) * 60)</code>.")}
              ${apiRow("Gap", "gap: var(--spacing-4)", "Gap por defecto. Se puede sobrescribir con <code>gap</code> o tokens de spacing.")}
              ${apiRow("Layout", "min-width: 0", "Evita overflow por contenido largo en contenedores flex/grid.")}
            </tbody>
          </table>
        </div>
      </div>`;

    return view(
      [
        `<div class="stack" style="gap:var(--spacing-4);width:100%">${examples}</div>`,
        api,
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
    );
  },
};
