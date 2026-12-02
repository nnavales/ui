import { view } from "../view.js";

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);width:min(100%, calc(var(--u) * 80))">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Separator",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Empty", `<hr class="separator">`),
      cell("Labeled", `<div class="separator" role="separator">Or continue with</div>`),
      cell(
        "Vertical",
        `<div class="cluster" style="gap:var(--spacing-3);height:calc(var(--u) * 12)">` +
          `<span>First</span><hr class="separator separator-vertical" aria-orientation="vertical"><span>Second</span>` +
        `</div>`,
      ),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Separator es CSS-only. Usá <code>&lt;hr&gt;</code> para separadores vacíos y un elemento con contenido para labeled.</p>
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
              ${apiRow("Base", "separator", "Separador horizontal. Vacío con <code>&lt;hr class=\"separator\"&gt;</code>.")}
              ${apiRow("Labeled", "separator + contenido", "Usar <code>&lt;div class=\"separator\" role=\"separator\"&gt;Texto&lt;/div&gt;</code>.")}
              ${apiRow("Variante", "separator-vertical", "Separador vertical. En <code>&lt;hr&gt;</code> agregar <code>aria-orientation=\"vertical\"</code>.")}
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
