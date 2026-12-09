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

const makeTable = ({ caption = "", footer = false } = {}) => {
  const table = document.createElement("table");
  table.className = "table";
  if (caption) {
    const cap = document.createElement("caption");
        cap.textContent = caption;
    table.append(cap);
  }
  const thead = document.createElement("thead");
  thead.className = "table-header";
  thead.innerHTML = `<tr class="table-row"><th class="table-head" scope="col">Name</th><th class="table-head" scope="col">Status</th><th class="table-head" scope="col">Amount</th></tr>`;
  const tbody = document.createElement("tbody");
  [["Alpha", "Active", "$120"], ["Beta", "Pending", "$80"], ["Gamma", "Closed", "$45"]].forEach(([name, status, amount]) => {
    const tr = document.createElement("tr");
    tr.className = "table-row";
    [name, status, amount].forEach((v) => {
      const td = document.createElement("td");
      td.className = "table-cell";
      td.textContent = v;
      tr.append(td);
    });
    tbody.append(tr);
  });
  table.append(thead, tbody);
  if (footer) {
    const tfoot = document.createElement("tfoot");
    tfoot.className = "table-footer";
    tfoot.innerHTML = `<tr class="table-row"><td class="table-cell">Total</td><td class="table-cell"></td><td class="table-cell">$245</td></tr>`;
    table.append(tfoot);
  }
  return table;
};

export default {
  title: "Foundations/Table",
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
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 4)";

    const responsiveTable = document.createElement("div");
    responsiveTable.className = "table-scroll";
    responsiveTable.tabIndex = 0;
    responsiveTable.setAttribute("role", "region");
    responsiveTable.setAttribute("aria-label", "Responsive table");
    responsiveTable.append(makeTable({ caption: "Recent invoices" }));

    examples.append(
      cell("Default", makeTable()),
      cell("Caption", makeTable({ caption: "Recent invoices" })),
      cell("Footer", makeTable({ caption: "Recent invoices", footer: true })),
      cell("Horizontal scroll", responsiveTable),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Tabla CSS-only con clases de estructura.</p>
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
              ${apiRow("Base", "table", "Tabla principal.")}
              ${apiRow("Hijos", "caption/header/footer/row/head/cell", "Estructura interna; caption nativa.")}
              ${apiRow("Responsive", "table-scroll", "Wrapper con scroll horizontal local. Agregar <code>tabindex=\"0\"</code> y nombre accesible.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
