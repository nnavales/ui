import { DatePicker, Popover } from "ui-library";
import { hydrateIcons } from "../icons.js";

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

const datePicker = ({ mode = "single", presets = false, locale = "en" } = {}) => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "calc(var(--u) * 80)";

  const attributes = [
    `data-mode="${mode}"`,
    `lang="${locale}"`,
    'aria-label="Choose a date"',
    mode === "single" ? 'data-value="2026-11-15"' : 'data-value="2026-11-10/2026-11-16"',
  ].join(" ");

  root.innerHTML = `
    <p class="field-title">${mode === "range" ? "Date range" : "Date"}</p>
    <div class="date-picker popover" ${attributes}>
      <button class="btn date-picker-trigger" type="button" aria-expanded="false">
        <span class="date-picker-value"></span>
      </button>
      <div class="popover-content date-picker-content">
        <div class="date-picker-layout">
          ${presets ? '<div class="date-picker-presets"></div>' : ""}
          <div class="date-picker-main"><div class="calendar-basic date-picker-calendar"></div></div>
        </div>
      </div>
    </div>`;
  return root;
};

export default {
  title: "Forms/DatePicker",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 120)";

    const intro = document.createElement("div");
    intro.className = "stack";
    intro.style.gap = "var(--spacing-2)";
    intro.innerHTML = `<p class="detail">DatePicker</p><p class="caption">Selector de fecha (y rango) basado en Calendar + Popover. Requiere inicializar <code>Popover.init</code> y <code>DatePicker.init</code>.</p>`;
    root.append(intro);

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <div style="overflow:auto">
          <table style="width:100%;border-collapse:collapse;font-size:var(--text-xs)">
            <thead>
              <tr>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Miembro</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Tipo / firma</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Descripción</th>
              </tr>
            </thead>
            <tbody>
              ${apiRow("DatePicker.init", "(root?) => controllers[]", "Inicializa date-pickers dentro de root.")}
              ${apiRow("DatePicker.of", "(el) => controller|undefined", "Obtiene el controller de un elemento.")}
              ${apiRow("DatePicker.destroy", "(root?)", "Destruye instancias en root.")}
              ${apiRow("DatePicker.create/mount", "(options?)", "Crea el markup y opcionalmente lo monta. Opciones: mode, value, format, min, max, locale, presets, label, className.")}
              ${apiRow("DatePicker.format", "(date, pattern, locale)", "Formatea una fecha (PPP/PP/P).")}
              ${apiRow("Controller", "open/close/toggle/isOpen", "Control del popover.")}
              ${apiRow("Controller", "getValue/setValue", "Lee/escribe <code>{ start, end, value }</code>. Acepta string ISO o <code>{start,end}</code>.")}
              ${apiRow("Controller", "getText", "Devuelve el texto visible formateado del trigger.")}
              ${apiRow("Attrs", "data-mode, data-value, data-format, data-min, data-max, lang", "Configuración por HTML; <code>data-mode=\"range\"</code> para rango.")}
            </tbody>
          </table>
        </div>
      </div>`;
    root.append(api);

    const examplesTitle = document.createElement("p");
    examplesTitle.className = "detail";
    examplesTitle.textContent = "Ejemplos";
    root.append(examplesTitle);

    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 80), 100%), 1fr))";
    grid.style.gap = "calc(var(--u) * 4)";

    const ex1 = datePicker({ mode: "single", locale: "en" });
    const ex2 = datePicker({ mode: "range", locale: "en" });
    const ex3 = datePicker({ mode: "range", presets: true, locale: "en" });
    const ex4 = datePicker({ mode: "single", locale: "es" });

    grid.append(ex1, ex2, ex3, ex4);
    root.append(grid);

    hydrateIcons(root);
    Popover.init(root);
    DatePicker.init(root);
    return root;
  },
};
