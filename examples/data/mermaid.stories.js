import { Mermaid } from "ui-library";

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

function createDiagram({ label, source }) {
  const host = document.createElement("div");
  host.className = "mermaid";
  host.setAttribute("aria-label", label);
  const pre = document.createElement("pre");
  pre.className = "mermaid-source";
  pre.textContent = source;
  const render = document.createElement("div");
  render.className = "mermaid-render";
  host.append(pre, render);
  return host;
}

export default {
  title: "Data/Mermaid",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.width = "100%";
    root.style.minWidth = "0";
    root.style.boxSizing = "border-box";
    root.style.maxWidth = "calc(var(--u) * 180)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.minWidth = "0";

    examples.append(
      cell("Flowchart", createDiagram({
        label: "Login flow",
        source: [
          "flowchart TD",
          "  A[Start] --> B{Valid credentials?}",
          "  B -->|Yes| C[Dashboard]",
          "  B -->|No| D[Error message]",
          "  D --> A",
        ].join("\n"),
      })),
      cell("Sequence", createDiagram({
        label: "Request sequence",
        source: [
          "sequenceDiagram",
          "  participant U as User",
          "  participant A as App",
          "  participant S as Server",
          "  U->>A: Open page",
          "  A->>S: GET /data",
          "  S-->>A: JSON payload",
          "  A-->>U: Rendered view",
        ].join("\n"),
      })),
      cell("State", createDiagram({
        label: "Order states",
        source: [
          "stateDiagram-v2",
          "  [*] --> Pending",
          "  Pending --> Paid: payment confirmed",
          "  Paid --> Shipped",
          "  Shipped --> [*]",
        ].join("\n"),
      })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Diagramas Mermaid renderizados como SVG con Pele. Requiere el peer opcional <code>pele.js</code>; sin el peer, la fuente queda visible como texto.</p>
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
              ${apiRow("Base", "mermaid", "Contenedor del diagrama.")}
              ${apiRow("Hijos", "mermaid-source / mermaid-render", "Fuente del diagrama y salida SVG.")}
              ${apiRow("JS", "Mermaid.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "render/source", "Re-renderiza con el tema actual y lee la fuente.")}
              ${apiRow("Motor", "Pele", "Todo diagrama Mermaid se renderiza con Pele, cambie el tema solo.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Mermaid.init(root);
    return root;
  },
};
