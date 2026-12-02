import { view } from "../view.js";

const body = (label) =>
  `<div style="padding:calc(var(--u) * 4);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);text-align:center">${label}</div>`;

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
  title: "Foundations/Container",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default", `<div class="container">${body("Default container")}</div>`),
      cell("Custom width", `<div class="container" style="--width:calc(var(--u) * 80)">${body("--width: calc(var(--u) * 80)")}</div>`),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Container es una primitiva de layout CSS-only (utility). Restringe ancho y centra horizontalmente.</p>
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
              ${apiRow("Base", "container", "Ancho completo, centrado con <code>margin-inline: auto</code> y <code>max-inline-size</code>.")}
              ${apiRow("Custom prop", "--width", "Ancho máximo (default <code>calc(var(--u) * 256)</code>). Usar <code>100%</code> o <code>none</code> para ocupar todo el ancho.")}
              ${apiRow("Custom prop", "--height", "Alto máximo opcional (default <code>none</code>, mapea a <code>max-block-size</code>).")}
              ${apiRow("Layout", "min-inline-size: 0", "Evita overflow en contenedores flex/grid.")}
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
