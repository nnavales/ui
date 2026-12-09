import { Combobox } from "ui-library";
import { hydrateIcons } from "../icons.js";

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

const frameworks = [
  ["react", "React"],
  ["vue", "Vue"],
  ["svelte", "Svelte"],
  ["angular", "Angular"],
];

const option = ([value, label], selected = false) =>
  `<div class="combobox-item" data-value="${value}"${selected ? ' aria-selected="true"' : ""}>
    <span data-icon="demo"></span>${label}
  </div>`;

const combobox = ({ variant = "single" } = {}) => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "calc(var(--u) * 80)";

  const multiple = variant === "multiple";
  const empty = variant === "empty";
  const disabled = variant === "disabled";
  const invalid = variant === "invalid";
  const inputValue = variant === "single" ? "React" : "";

  const field = `<input class="${multiple ? "combobox-chips-input" : "input combobox-input"}" type="text" value="${multiple ? "" : inputValue}" placeholder="${multiple ? "Add frameworks..." : "Search frameworks..."}" aria-label="Framework${multiple ? "s" : ""}"${disabled ? " disabled" : ""}${invalid ? ' aria-invalid="true"' : ""}>`;

  const body = empty
    ? '<div class="combobox-empty">No frameworks found.</div>'
    : variant === "groups"
      ? `<div class="combobox-group">
          <div class="combobox-label">Lightweight</div>
          ${option(frameworks[0])}${option(frameworks[2])}
        </div>
        <div class="combobox-group">
          <div class="combobox-label">Full featured</div>
          ${option(frameworks[1])}${option(frameworks[3])}
        </div>`
      : `<div class="combobox-list">${frameworks
          .map((entry, index) => option(entry, (variant === "single" && index === 0) || (multiple && index < 2)))
          .join("")}</div>`;

  root.innerHTML = `
    <label class="label">Framework${multiple ? "s" : ""}</label>
    <div class="combobox"${multiple ? " data-multiple" : ""}${disabled ? ' aria-disabled="true"' : ""}>
      ${field}
      <div class="combobox-content">${body}</div>
    </div>
    ${invalid ? '<p class="field-error">Choose a valid framework.</p>' : ""}`;
  return root;
};

export default {
  title: "Forms/Combobox",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 180)";

    const examples = document.createElement("div");
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, calc(var(--u) * 72)), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const single = combobox({ variant: "single" });
    const multiple = combobox({ variant: "multiple" });
    const groups = combobox({ variant: "groups" });
    const empty = combobox({ variant: "empty" });
    const disabled = combobox({ variant: "disabled" });
    const invalid = combobox({ variant: "invalid" });

    examples.append(
      cell("Single", single),
      cell("Multiple (chips)", multiple),
      cell("Groups", groups),
      cell("Empty", empty),
      cell("Disabled", disabled),
      cell("Invalid", invalid),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Input con lista filtrable. Soporta selección simple o múltiple.</p>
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
              ${apiRow("Base", "combobox / combobox-input / combobox-content", "Estructura.")}
              ${apiRow("Opciones", "combobox-item[data-value]", "Items seleccionables.")}
              ${apiRow("Múltiple", "data-multiple", "Selección múltiple (JS crea chips automáticamente).")}
              ${apiRow("Grupos", "combobox-group / combobox-label", "Agrupación opcional.")}
              ${apiRow("Estado", "combobox-empty / data-clearable", "Sin resultados; clear opcional/auto.")}
              ${apiRow("Runtime", "data-open / aria-selected / data-highlighted", "Estado controlado por JS.")}
              ${apiRow("Evento", "comboboxchange { value, values }", "Cambio de selección.")}
              ${apiRow("JS", "Combobox.init/of/destroy", "Ciclo de vida. <code>of</code> busca ancestros.")}
              ${apiRow("Controller", "open/close/toggle/isOpen", "Control del listbox.")}
              ${apiRow("Controller", "getValue/getValues/setValue", "Lee/escribe simple o múltiple.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    hydrateIcons(root);
    Combobox.init(root);
    return root;
  },
};
