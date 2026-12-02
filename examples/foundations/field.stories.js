import { view } from "../view.js";

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);width:min(100%, calc(var(--u) * 80))">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const field = ({ title = "Email", description = "", error = "", control = `<input class="input" placeholder="you@example.com">`, horizontal = false, disabled = false } = {}) => {
  const attrs = `${horizontal ? ' class="field field-horizontal"' : ' class="field"'}${disabled ? ' aria-disabled="true"' : ""}`;
  const header = `<div class="field-content"><label class="field-title">${title}</label>` +
    `${description ? `<p class="field-description">${description}</p>` : ""}</div>`;
  return `<div${attrs}>${header}${control}${error ? `<p class="field-error">${error}</p>` : ""}</div>`;
};

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Field",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default", field({})),
      cell("With description", field({ description: "We will never share it with anyone." })),
      cell("With error", field({ error: "Enter a valid email address.", control: `<input class="input" aria-invalid="true" value="not-an-email">` })),
      cell("Horizontal", field({ horizontal: true, title: "Notifications", description: "Receive product updates.", control: `<input class="switch" type="checkbox" role="switch" checked>` })),
      cell("Disabled", field({ disabled: true, description: "Managed by your organization.", control: `<input class="input" value="Locked" disabled>` })),
      cell(
        "Choice group",
        `<div class="field">` +
          `<div class="field-content"><p class="field-title">Notifications</p><p class="field-description">Choose what you want to hear about.</p></div>` +
          `<div class="stack">` +
            `<label class="label"><input class="checkbox" type="checkbox" checked> Product updates</label>` +
            `<label class="label"><input class="checkbox" type="checkbox"> Security alerts</label>` +
          `</div>` +
        `</div>`,
      ),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Field es CSS-only. Define estructura y estilos para label, descripción, error y agrupación de campos.</p>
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
              ${apiRow("Base", "field", "Contenedor de un campo.")}
              ${apiRow("Estructura", "field-content", "Agrupa título y descripción.")}
              ${apiRow("Texto", "field-title", "Título visual dentro de <code>field-content</code>. Para labels simples fuera de Field, usar <code>.label</code>.")}
              ${apiRow("Texto", "field-description / field-error", "Texto auxiliar o de error. El error va debajo del control.")}
              ${apiRow("Estructura", "field-group", "Apila varios campos con mayor separación (estructura de formulario).")}
              ${apiRow("Layout", "field-horizontal", "Alinea contenido y control en fila.")}
              ${apiRow("Estado", "disabled / aria-disabled", "Atenúa label y descripción dentro del field.")}
              ${apiRow("A11y", "aria-invalid / aria-describedby", "Para error real, el control debe reflejar estado inválido y describirse con el texto de error.")}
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
