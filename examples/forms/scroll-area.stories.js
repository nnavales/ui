import { ScrollArea } from "ui-library";

const paragraphs = Array.from(
  { length: 12 },
  (_, i) =>
    `<p class="body" style="margin:0"><strong>Item ${i + 1}</strong> — Scrollable content inside a keyboard-focusable viewport.</p>`,
).join("");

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
  title: "Forms/ScrollArea",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 140)";

    const examples = document.createElement("div");
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 70), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const vertical = document.createElement("div");
    vertical.className = "scroll-area";
    vertical.style.height = "calc(var(--u) * 45)";
    vertical.style.maxWidth = "calc(var(--u) * 90)";
    vertical.innerHTML = `<div class="stack" style="gap:var(--spacing-3);padding:var(--spacing-2)">${paragraphs}</div>`;

    const horizontal = document.createElement("div");
    horizontal.className = "scroll-area";
    horizontal.setAttribute("aria-orientation", "horizontal");
    horizontal.style.height = "calc(var(--u) * 30)";
    horizontal.innerHTML = `<div class="cluster" style="gap:var(--spacing-4);width:calc(var(--u) * 300);padding:var(--spacing-2)">
      ${Array.from({ length: 8 }, (_, i) => `<div class="card" style="min-width:calc(var(--u) * 35)"><div class="card-content">Card ${i + 1}</div></div>`).join("")}
    </div>`;

    examples.append(
      cell("Vertical", vertical),
      cell("Horizontal", horizontal),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Scroll nativo con estilo consistente. <code>ScrollArea.init()</code> agrega a11y básica al contenedor.</p>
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
              ${apiRow("Base", "scroll-area", "Contenedor con scroll nativo.")}
              ${apiRow("Orientación", 'aria-orientation="horizontal"', "Scroll horizontal; por defecto vertical.")}
              ${apiRow("A11y", "aria-label", "Label opcional; fallback localizado por <code>lang</code>.")}
              ${apiRow("JS API", "ScrollArea.init/of/destroy", "Ciclo de vida.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    ScrollArea.init(root);
    return root;
  },
};
