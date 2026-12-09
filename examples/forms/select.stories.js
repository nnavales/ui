import { Select } from "ui-library";
import { icon as svgIcon, hydrateIcons } from "../icons.js";

let uid = 0;

const option = (value, label, selected = false, icon = "infoCircle") =>
  `<div class="select-item" data-value="${value}"${selected ? ' aria-selected="true"' : ""}>` +
  `<span data-icon="demo"></span>${label}</div>`;

const select = ({ variant = "default", placeholder = "Select a fruit", selectedLabel = "", open = false } = {}) => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "calc(var(--u) * 70)";

  let body = "";
  let label = selectedLabel || placeholder;
  let hasValue = Boolean(selectedLabel);

  if (variant === "search") {
    body = `<div class="select-search">
      <input class="input" type="search" placeholder="Search...">
    </div>
    <div class="select-group">${option("apple", "Apple")}${option("banana", "Banana")}${option("cherry", "Cherry")}${option("date", "Date")}</div>`;
  } else if (variant === "grouped") {
    body = `<div class="select-group">
      <div class="select-group-label">Fruit</div>
      ${option("apple", "Apple", true)}${option("banana", "Banana")}
    </div>
    <div class="select-group">
      <div class="select-group-label">Vegetables</div>
      ${option("carrot", "Carrot")}${option("pepper", "Pepper")}
    </div>`;
    hasValue = true;
    label = "Apple";
  } else if (variant === "long") {
    const names = [
      "Afghanistan", "Brazil", "Canada", "Denmark", "Egypt", "Finland", "Greece",
      "Honduras", "India", "Japan", "Kenya", "Lebanon", "Mexico", "Norway",
      "Oman", "Portugal", "Qatar", "Romania", "Spain", "Turkey", "Ukraine", "Vietnam",
    ];
    body = `<div class="select-group">${names
      .map((name, index) => option(name.toLowerCase(), name, index === 0))
      .join("")}</div>`;
    hasValue = true;
    label = "Afghanistan";
  } else {
    body = `<div class="select-group">${option("apple", "Apple", variant === "selected")}${option("banana", "Banana")}${option("cherry", "Cherry")}${option("date", "Date")}</div>`;
    hasValue = variant === "selected";
    if (variant === "selected") label = "Apple";
  }

  const invalid = variant === "invalid";
  const disabled = variant === "disabled";

  root.innerHTML = `
    <label class="label">Fruit</label>
    <div class="select" ${open ? 'data-story-open=""' : ""}${disabled ? " disabled" : ""}${invalid ? ' aria-invalid="true"' : ""}>
      <span class="select-value"${hasValue || invalid ? "" : " data-placeholder"}>${label}</span>
      ${body}
    </div>
  `;
  return root;
};

// init handled in Overview render; open marked selects via controller.open().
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

export default {
  title: "Forms/Select",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 120)";

    const examples = document.createElement("div");
    examples.className = "stack";
    examples.style.gap = "var(--spacing-4)";

    const configs = [
      ["Default", { variant: "default" }],
      ["Selected", { variant: "selected" }],
      ["Open", { variant: "default", open: true }],
      ["Search", { variant: "search", open: true }],
      ["Grouped", { variant: "grouped", open: true }],
      ["Disabled", { variant: "disabled" }],
      ["Invalid", { variant: "invalid" }],
      ["Long list with hint", { variant: "long", open: true }],
    ];

    configs.forEach(([title, opts]) => {
      examples.append(cell(title, select(opts)));
    });

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Select es un componente JS. El listbox se crea por JS; el usuario declara trigger y opciones. <code>data-open</code> es runtime-owned.</p>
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
              ${apiRow("Base", "select", "Contenedor raíz. El trigger/listbox se crean por JS.")}
              ${apiRow("Valor", "select-value", "Texto visible; estado placeholder con <code>data-placeholder</code>.")}
              ${apiRow("Opción", "select-item", "Opción <code>role=option</code>; valor en <code>data-value</code>.")}
              ${apiRow("Grupos", "select-group / select-group-label", "Agrupa opciones con etiqueta.")}
              ${apiRow("Búsqueda", "select-search", "Filtro opcional dentro del contenido. El ícono de búsqueda se inyecta por JS.")}
              ${apiRow("Estado", "data-open", "Runtime-owned. Indica que el select está abierto.")}
              ${apiRow("Evento", "selectchange", "Detalle: <code>{ value: string | null }</code>.")}
              ${apiRow("JS API", "Select.init/of/destroy", "Static: <code>init(root?)</code>, <code>of(el)</code>, <code>destroy(root?)</code>.")}
              ${apiRow("JS API", "Select.create/mount", "Crea desde <code>{ items, value, placeholder, label, className }</code>.")}
              ${apiRow("Controller", "open/close/toggle/isOpen/getValue/setValue", "Controller devuelto por init/of. <code>getValue()</code> devuelve <code>null</code> sin selección; <code>setValue(null)</code> limpia. <code>value</code> queda como alias.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);

    hydrateIcons(root);
    const controllers = Select.init(root);
    const selects = Array.from(root.querySelectorAll(".select"));
    selects.forEach((el, i) => {
      if (el.hasAttribute("data-story-open")) {
        el.removeAttribute("data-story-open");
        controllers[i]?.open();
      }
    });

    return root;
  },
};
