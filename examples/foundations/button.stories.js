import { view } from "../view.js";
import { icon as svgIcon } from "../icons.js";

const icon = (name) => svgIcon(name).outerHTML;

const cell = (label, markup, style = "") =>
  `<div class="stack" style="padding:calc(var(--u) * 2.5);border:1px solid var(--border);border-radius:var(--radius);${style}">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const button = ({ label, cls = "", attrs = "", body }) =>
  `<button class="btn${cls ? " " + cls : ""}" ${attrs}>${body ?? label}</button>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Button",
};

export const Overview = {
  render: () => {
    const variants = [
      { label: "Default", cls: "" },
      { label: "Default (explicit)", cls: "btn-default" },
      { label: "Ghost", cls: "btn-ghost" },
      { label: "Destructive", cls: "btn-destructive" },
      { label: "Action", cls: "btn-action" },
      { label: "Link", cls: "btn-link" },
    ];
    const states = [
      { label: "Default", attrs: "" },
      { label: "Disabled", attrs: "disabled" },
      { label: "Hover", attrs: 'aria-expanded="true"' },
    ];

    const head = ["", ...states.map((s) => s.label), "With icon", "Icon only"]
      .map(
        (label) =>
          `<span class="caption" style="padding-block-end:var(--spacing-1)">${label}</span>`,
      )
      .join("");

    const rows = variants
      .map((variant) => {
        const cells = states
          .map((state) =>
            `<div>${button({ label: variant.label, cls: variant.cls, attrs: state.attrs })}</div>`,
          )
          .join("");
        const withIcon = `<div>${button({ cls: variant.cls, body: `${icon("demo")}<span>${variant.label}</span>` })}</div>`;
        const iconOnly = `<div>${button({ cls: [variant.cls, "btn-icon"].filter(Boolean).join(" "), attrs: 'aria-label="Search"', body: icon("demo") })}</div>`;
        return `<strong style="font-size:var(--text-xs);align-self:center">${variant.label}</strong>${cells}${withIcon}${iconOnly}`;
      })
      .join("");

    const layouts = [
      cell("Icon right", button({ body: `<span>Next</span>${icon("demo")}` })),
      cell("Full width (block)", button({ label: "Block button", cls: "btn-block" }), "width:min(100%, calc(var(--u) * 90))"),
      cell("Space between", button({ cls: "btn-between", attrs: 'style="width:calc(var(--u) * 56)"', body: `<span>Label</span>${icon("demo")}` })),
      cell("Align start", button({ cls: "btn-start", attrs: 'style="width:calc(var(--u) * 56)"', body: `${icon("demo")}<span>Back</span>` })),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="field-title">API</p>
        <p class="caption">Button es CSS-only. La API pública son clases y atributos HTML.</p>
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
              ${apiRow("Base", "btn", "Clase base requerida.")}
              ${apiRow("Variante", "btn-default", "Variante explícita del estilo default (mismo look que <code>btn</code>).")}
              ${apiRow("Variante", "btn-ghost", "Sin edge, fondo sutil.")}
              ${apiRow("Variante", "btn-destructive", "Acción destructiva, usa <code>--edge-destructive</code>.")}
              ${apiRow("Variante", "btn-action", "Alta énfasis, fondo invertido, sin edge.")}
              ${apiRow("Variante", "btn-link", "Aspecto de link, sin edge, altura auto.")}
              ${apiRow("Modificador", "btn-icon", "Ícono solo (cuadrado, sin padding). Requiere <code>aria-label</code>. Sin variante de color, es quiet (muted, sin fondo/edge; hover a foreground). Se combina con variantes visuales; no combinar con <code>btn-block</code>.")}
              ${apiRow("Layout", "btn-block", "Ancho completo (<code>display:flex; width:100%</code>).")}
              ${apiRow("Layout", "btn-between", "Separa contenido al inicio y final.")}
              ${apiRow("Layout", "btn-start", "Alinea contenido al inicio.")}
              ${apiRow("Estado", "disabled", "Usar en <code>&lt;button&gt;</code> nativo.")}
              ${apiRow("Estado", 'aria-disabled="true"', "Usar en <code>&lt;a&gt;</code>/elementos no-button; no bloquea acción por sí solo.")}
              ${apiRow("Estado", 'aria-expanded="true"', "Lo setea JS cuando el botón controla un elemento abierto/cerrado. No usar como hover manual.")}
            </tbody>
          </table>
        </div>
      </div>`;

    return view(
      [
        `<div class="table-scroll" tabindex="0" role="region" aria-label="Button variants"><div style="display:grid;grid-template-columns:calc(var(--u) * 24) repeat(5, max-content);gap:var(--spacing-3) var(--spacing-4);align-items:center">${head}${rows}</div></div>`,
        `<div class="stack" style="gap:var(--spacing-2)"><p class="field-title">Layouts</p><div class="cluster" style="align-items:flex-end">${layouts}</div></div>`,
        api,
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
    );
  },
};
