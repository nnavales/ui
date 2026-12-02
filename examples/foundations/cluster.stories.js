import { view } from "../view.js";

const items = ["One", "Two", "Three"]
  .map((label) => `<button class="btn">${label}</button>`)
  .join("");

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2)">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Cluster",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default", `<div class="cluster">${items}</div>`),
      cell("Wrapping", `<div class="cluster" style="width:calc(var(--u) * 45)">${items}</div>`),
      cell("Mixed controls", `<div class="cluster"><input class="input" style="width:calc(var(--u) * 40);flex:1" placeholder="Search"><button class="btn btn-action">Go</button></div>`),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Cluster es una primitiva de layout CSS-only (utility) para componer elementos relacionados en fila.</p>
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
              ${apiRow("Base", "cluster", "Layout horizontal con <code>display:flex; flex-wrap:wrap; align-items:center</code>.")}
              ${apiRow("Gap", "gap: var(--spacing-2)", "Gap por defecto. Se puede sobrescribir con <code>gap</code> o tokens de spacing.")}
              ${apiRow("Layout", "min-width: 0", "Evita overflow por contenido largo en contenedores flex/grid.")}
            </tbody>
          </table>
        </div>
      </div>`;

    return view(
      [
        `<div class="stack" style="gap:var(--spacing-4)">${examples}</div>`,
        api,
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4);max-width:calc(var(--u) * 120)",
    );
  },
};
