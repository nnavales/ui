import { Accordion } from "ui-library";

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

const items = [
  ["What is ui-library?", "A framework-free component library built on vanilla ES modules and CSS custom properties."],
  ["How do I install it?", "Import the public bundle and the stylesheet. No runtime framework is required."],
  ["Can I customize tokens?", "Yes. Every colour, radius and spacing value is a CSS custom property."],
];

const accordion = ({ multiple = false, openFirst = false, disabledLast = false } = {}) => {
  const root = document.createElement("div");
  root.className = "accordion";
  if (multiple) root.dataset.multiple = "";
  root.innerHTML = items
    .map(
      ([title, body], index) => `
  <div class="accordion-item">
    <button class="accordion-trigger" type="button" aria-expanded="${openFirst && index === 0 ? "true" : "false"}"${disabledLast && index === items.length - 1 ? " disabled" : ""}><span>${title}</span></button>
    <div class="accordion-content"><p>${body}</p></div>
  </div>`
    )
    .join("");
  return root;
};

export default {
  title: "Forms/Accordion",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 160)";

    const examples = document.createElement("div");
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 70), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    examples.append(
      cell("Default", accordion()),
      cell("Open", accordion({ openFirst: true })),
      cell("Disabled item", accordion({ disabledLast: true })),
      cell("Multiple", accordion({ multiple: true, openFirst: true })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Acordeón con items colapsables. Estado inicial por <code>aria-expanded</code>.</p>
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
              ${apiRow("Base", "accordion / accordion-item / accordion-trigger / accordion-content", "Estructura.")}
              ${apiRow("Estado inicial", "aria-expanded=\"true\"", "Abre item al inicializar.")}
              ${apiRow("Múltiple", "data-multiple", "Permite varios items abiertos.")}
              ${apiRow("Disabled", "disabled en trigger", "Deshabilita item.")}
              ${apiRow("JS", "Accordion.init/of/destroy", "Ciclo de vida. <code>of</code> busca ancestros.")}
              ${apiRow("JS", "Accordion.create/mount", "Crea desde <code>{ items, multiple, className }</code>.")}
              ${apiRow("Controller", "open/close/toggle/isOpen/getValue/setValue", "Control por <code>data-value</code> del item.")}
              ${apiRow("Evento", "accordionchange", "Detail: { item, open }.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Accordion.init(root);
    return root;
  },
};
