import { view } from "../view.js";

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
  title: "Foundations/Label",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Stacked", `<div class="stack" style="gap:var(--spacing-1)"><label class="label" for="label-stacked">Email</label><input class="input" id="label-stacked" placeholder="you@example.com"></div>`),
      cell("Inline", `<div class="cluster" style="gap:var(--spacing-2)"><label class="label" for="label-inline">Email</label><input class="input" id="label-inline" placeholder="you@example.com" style="flex:1"></div>`),
      cell("Required", `<div class="stack" style="gap:var(--spacing-1)"><label class="label label-required" for="label-required">Email</label><input class="input" id="label-required" required></div>`),
      cell("Disabled", `<div class="stack" style="gap:var(--spacing-1)"><label class="label" for="label-disabled">Email</label><input class="input" id="label-disabled" disabled value="Locked"></div>`),
      cell("With control", `<label class="label"><input class="checkbox" type="checkbox" checked> Accept terms</label>`),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Label es CSS-only para labels simples/controles. Para el patrón completo de formulario (descripción/error/fieldset), usar <code>Field</code> (<code>field-title</code>).</p>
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
              ${apiRow("Base", "label", "Clase base para etiquetas de campos/controles.")}
              ${apiRow("Modificador", "label-required", "Muestra <code>*</code> visual. El control debe tener <code>required</code> o <code>aria-required=\"true\"</code>; el asterisco usa texto alternativo vacío.")}
              ${apiRow("Estado", ":disabled", "Si el control adyacente siguiente está disabled, el label baja opacidad y usa cursor not-allowed.")}
              ${apiRow("Asociación", "for / id", "Asociar label con control cuando no lo envuelve.")}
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
