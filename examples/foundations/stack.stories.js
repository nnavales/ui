import { view } from "../view.js";

const rows = (count) =>
  Array.from(
    { length: count },
    (_, index) =>
      `<div style="padding:calc(var(--u) * 3);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius)">Row ${index + 1}</div>`,
  ).join("");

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
  title: "Foundations/Stack",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default gap", `<div class="stack" style="width:min(calc(var(--u) * 70),100%)">${rows(3)}</div>`),
      cell("Custom gap", `<div class="stack" style="width:min(calc(var(--u) * 70),100%);gap:var(--spacing-6)">${rows(3)}</div>`),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Stack es una primitiva de layout CSS-only (utility). El contenedor es dueño del espaciado vertical.</p>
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
              ${apiRow("Base", "stack", "Layout vertical con <code>display:flex; flex-direction:column</code>.")}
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
