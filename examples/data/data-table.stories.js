import { DataTable } from "ui-library";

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

// examples/icons.js only provides demo/sidebarCollapse glyphs; inline the
// rest here, following its stroke svg pattern.
const svgIcon = (paths) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICONS = {
  sort: svgIcon('<path d="m8 9 4-4 4 4"></path><path d="m8 15 4 4 4-4"></path>'),
  edit: svgIcon('<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>'),
  trash: svgIcon(
    '<path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path>',
  ),
  arrowUp: svgIcon('<path d="M12 19V5"></path><path d="m5 12 7-7 7 7"></path>'),
};

const iconSpan = (markup, className = "") => {
  const span = document.createElement("span");
  if (className) span.className = className;
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = markup;
  return span;
};

const checkbox = ({ label, id = "", checked = false }) => {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.className = "checkbox";
  input.checked = checked;
  input.setAttribute("aria-label", label);
  if (id) input.id = id;
  return input;
};

const checkCell = ({ label, id = "", checked = false }) => {
  const td = document.createElement("td");
  td.className = "data-table-cell data-table-check";
  td.append(checkbox({ label, id, checked }));
  return td;
};

const textCell = (text, className = "data-table-cell") => {
  const td = document.createElement("td");
  td.className = className;
  td.textContent = text;
  return td;
};

const primaryCell = (text) => {
  const td = document.createElement("td");
  td.className = "data-table-cell";
  const span = document.createElement("span");
  span.className = "data-table-primary";
  span.textContent = text;
  td.append(span);
  return td;
};

const truncatedCell = (text, className = "data-table-cell") => {
  const td = document.createElement("td");
  td.className = className;
  const span = document.createElement("span");
  span.className = "data-table-truncate";
  span.textContent = text;
  td.append(span);
  return td;
};

const descriptionCell = (primary) => {
  const td = document.createElement("td");
  td.className = "data-table-cell";
  const primarySpan = document.createElement("span");
  primarySpan.className = "data-table-primary data-table-truncate";
  primarySpan.textContent = primary;
  td.append(primarySpan);
  return td;
};

const badgeCell = (type) => {
  const td = document.createElement("td");
  td.className = "data-table-cell";
  const span = document.createElement("span");
  span.className = "badge";
  span.textContent = type;
  td.append(span);
  return td;
};

const rateCell = (rate) => {
  const td = document.createElement("td");
  td.className = "data-table-cell data-table-cell--numeric";
  td.textContent = rate;
  return td;
};

const iconButton = (label, markup, action) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-icon";
  button.setAttribute("aria-label", label);
  if (action) button.dataset.action = action;
  button.innerHTML = markup;
  return button;
};

const actionsCell = (description) => {
  const td = document.createElement("td");
  td.className = "data-table-cell";
  const actions = document.createElement("span");
  actions.className = "data-table-actions";
  actions.append(iconButton(`Edit row: ${description}`, ICONS.edit, "edit"), iconButton(`Delete row: ${description}`, ICONS.trash, "delete"));
  td.append(actions);
  return td;
};

// A clickable cell value: any [data-action] inside a row emits
// datatableaction with the row id; the consumer decides what it does.
const estadoCell = (status) => {
  const td = document.createElement("td");
  td.className = "data-table-cell";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-link";
  button.dataset.action = "toggle-status";
  button.textContent = status;
  td.append(button);
  return td;
};

const plainHeader = (text, numeric = false) => {
  const th = document.createElement("th");
  th.className = numeric ? "data-table-head-cell data-table-head-cell--numeric" : "data-table-head-cell";
  th.scope = "col";
  th.textContent = text;
  return th;
};

const sortableHeader = (text, sort, key, numeric = false) => {
  const th = document.createElement("th");
  th.className = numeric ? "data-table-head-cell data-table-head-cell--numeric" : "data-table-head-cell";
  th.scope = "col";
  if (key) th.dataset.sortKey = key;
  th.setAttribute("aria-sort", sort);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "data-table-sort";
  // Numeric headers put the icon before the label so the label's right
  // edge aligns with the values below it.
  if (numeric) button.append(iconSpan(ICONS.sort, "data-table-sort-icon"), text);
  else button.append(`${text} `, iconSpan(ICONS.sort, "data-table-sort-icon"));
  th.append(button);
  return th;
};

const selectAllHeader = (id) => {
  const th = document.createElement("th");
  th.className = "data-table-head-cell data-table-check";
  th.scope = "col";
  th.append(checkbox({ label: "Select all rows", id }));
  return th;
};

// Column widths: a col with a percentage keeps it; a col without one
// shares whatever space is left with the other unassigned cols equally.
const colgroup = (widths) => {
  const group = document.createElement("colgroup");
  for (const width of widths) {
    const col = document.createElement("col");
    if (width) col.style.width = `${width}%`;
    group.append(col);
  }
  return group;
};

function createBar({ count, total, hidden = false }) {
  const bar = document.createElement("div");
  bar.className = "data-table-bar";
  bar.hidden = hidden;

  const countSpan = document.createElement("span");
  countSpan.className = "data-table-bar-count";
  countSpan.textContent = count;

  const totalSpan = document.createElement("span");
  totalSpan.className = "data-table-bar-total";
  totalSpan.textContent = total;

  const spacer = document.createElement("span");
  spacer.className = "spacer";

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "btn btn-sm btn-destructive";
  remove.dataset.action = "delete-selected";
  remove.textContent = "Delete selected";

  const clear = document.createElement("button");
  clear.type = "button";
  clear.className = "btn btn-sm btn-ghost";
  clear.dataset.action = "clear-selection";
  clear.textContent = "Clear";

  bar.append(countSpan, totalSpan, spacer, remove, clear);
  return bar;
}

function createHost({ label, selectable = false }) {
  const host = document.createElement("div");
  host.className = "data-table";
  if (selectable) host.setAttribute("data-selectable", "");

  const scroll = document.createElement("div");
  scroll.className = "data-table-scroll";
  scroll.tabIndex = 0;
  scroll.setAttribute("role", "region");
  scroll.setAttribute("aria-label", label);

  host.append(scroll);
  return { host, scroll };
}

const transactions = [
  { date: "01 Feb 2026", type: "ING", description: "Salary", accounts: "1", amount: "854.200", currency: "ARS", rate: "—", frequency: "Mensual", category: "Ingresos", payment: "Transferencia", status: "Confirmado" },
  { date: "02 Feb 2026", type: "EGR", description: "Grocery store", accounts: "2", amount: "32.450", currency: "ARS", rate: "—", frequency: "Única", category: "Alimentación", payment: "Tarjeta", status: "Confirmado", selected: true },
  { date: "03 Feb 2026", type: "ING", description: "Freelance project", accounts: "1", amount: "210.000", currency: "ARS", rate: "—", frequency: "Única", category: "Ingresos", payment: "Transferencia", status: "Confirmado" },
  { date: "05 Feb 2026", type: "EGR", description: "Rent", accounts: "1", amount: "385.000", currency: "ARS", rate: "—", frequency: "Mensual", category: "Vivienda", payment: "Transferencia", status: "Confirmado", highlighted: true },
  { date: "07 Feb 2026", type: "TRF", description: "Savings transfer", accounts: "2", amount: "120,50", currency: "USD", rate: "1.045,00", frequency: "Única", category: "Ahorro", payment: "Transferencia", status: "Pendiente" },
  { date: "09 Feb 2026", type: "EGR", description: "Pharmacy", accounts: "1", amount: "18.750", currency: "ARS", rate: "—", frequency: "Única", category: "Salud", payment: "Tarjeta", status: "Confirmado" },
  { date: "11 Feb 2026", type: "EGR", description: "Streaming subscription", accounts: "1", amount: "12.999", currency: "ARS", rate: "—", frequency: "Mensual", category: "Entretenimiento", payment: "Tarjeta", status: "Confirmado" },
  { date: "13 Feb 2026", type: "ING", description: "Interest", accounts: "1", amount: "45,00", currency: "USD", rate: "1.045,00", frequency: "Mensual", category: "Ingresos", payment: "Transferencia", status: "Confirmado" },
];

function createRow(row, index = 0) {
  const tr = document.createElement("tr");
  tr.className = "data-table-row";
  tr.dataset.id = row.id || `tx-${index + 1}`;
  if (row.selected) tr.setAttribute("data-selected", "true");
  if (row.highlighted) tr.setAttribute("data-highlighted", "true");
  tr.replaceChildren(...readCells(row, Boolean(row.selected)));
  return tr;
}

const editingInput = (label, value, numeric = false, field = "") => {
  const input = document.createElement("input");
  input.type = "text";
  input.className = numeric ? "input data-table-cell--numeric" : "input";
  input.value = value;
  input.setAttribute("aria-label", label);
  if (field) input.dataset.editField = field;
  return input;
};

const editingSelect = (label, options, selected, field = "") => {
  const wrap = document.createElement("div");
  wrap.className = "native-select-wrapper";
  const select = document.createElement("select");
  select.className = "native-select";
  select.setAttribute("aria-label", label);
  if (field) select.dataset.editField = field;
  options.forEach((text) => {
    const option = document.createElement("option");
    option.textContent = text;
    option.selected = text === selected;
    select.append(option);
  });
  wrap.append(select);
  return wrap;
};

const editingCell = (node) => {
  const td = document.createElement("td");
  td.className = "data-table-cell";
  td.append(node);
  return td;
};

// Save/Cancel take the Estado and Opciones columns in the editing row.
const editingActionsCell = (node) => {
  const td = document.createElement("td");
  td.className = "data-table-cell data-table-cell--numeric";
  td.colSpan = 2;
  td.append(node);
  return td;
};

const inlineActions = () => {
  const save = document.createElement("button");
  save.type = "button";
  save.className = "btn btn-sm";
  save.textContent = "Save";
  save.dataset.action = "save-edit";

  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "btn btn-sm btn-ghost";
  cancel.textContent = "Cancel";
  cancel.dataset.action = "cancel-edit";

  const span = document.createElement("span");
  span.className = "data-table-inline-actions";
  span.append(save, cancel);
  return span;
};

function createEditingRow() {
  const tr = document.createElement("tr");
  tr.className = "data-table-row";
  tr.dataset.id = "tx-editing";
  tr.setAttribute("data-editing", "true");

  tr.append(
    checkCell({ label: "Select row Bookstore, 15 Feb 2026" }),
    editingCell(editingInput("Date", "15 Feb 2026", false, "date")),
    editingCell(editingSelect("Type", ["ING", "EGR", "TRF"], "EGR", "type")),
    editingCell(editingInput("Description", "Bookstore", false, "description")),
    textCell("1", "data-table-cell data-table-cell--numeric"),
    editingCell(editingInput("Amount", "24.300", true, "amount")),
    editingCell(editingSelect("Currency", ["ARS", "USD"], "ARS", "currency")),
    rateCell("—"),
    editingCell(editingSelect("Frequency", ["Única", "Mensual", "Semanal"], "Única", "frequency")),
    editingCell(editingSelect("Category", ["Alimentación", "Vivienda", "Salud", "Transporte", "Entretenimiento", "Educación", "Ingresos", "Ahorro"], "Educación", "category")),
    truncatedCell("Tarjeta"),
    editingActionsCell(inlineActions()),
  );
  return tr;
}

// Read-mode and edit-mode cells for a data row. Editing swaps the cells
// (consumer side) before the controller snapshots the input values.
function readCells(data, checked) {
  return [
    checkCell({ label: `Select row ${data.description}, ${data.date}`, checked }),
    primaryCell(data.date),
    badgeCell(data.type),
    descriptionCell(data.description),
    textCell(data.accounts, "data-table-cell data-table-cell--numeric"),
    textCell(data.amount, "data-table-cell data-table-cell--numeric"),
    textCell(data.currency),
    rateCell(data.rate),
    truncatedCell(data.frequency),
    truncatedCell(data.category),
    truncatedCell(data.payment),
    estadoCell(data.status),
    actionsCell(data.description),
  ];
}

function editCells(data, checked) {
  return [
    checkCell({ label: `Select row ${data.description}, ${data.date}`, checked }),
    editingCell(editingInput("Date", data.date, false, "date")),
    editingCell(editingSelect("Type", ["ING", "EGR", "TRF"], data.type, "type")),
    editingCell(editingInput("Description", data.description, false, "description")),
    editingCell(editingInput("Installments", data.accounts, true, "accounts")),
    editingCell(editingInput("Amount", data.amount, true, "amount")),
    editingCell(editingSelect("Currency", ["ARS", "USD"], data.currency, "currency")),
    rateCell(data.rate),
    editingCell(editingSelect("Frequency", ["Única", "Mensual", "Semanal"], data.frequency, "frequency")),
    editingCell(editingSelect("Category", ["Alimentación", "Vivienda", "Salud", "Transporte", "Entretenimiento", "Educación", "Ingresos", "Ahorro"], data.category, "category")),
    truncatedCell(data.payment),
    editingActionsCell(inlineActions()),
  ];
}

function createToTopButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-icon btn-default data-table-to-top";
  button.hidden = true;
  button.setAttribute("aria-label", "Back to top");
  button.innerHTML = ICONS.arrowUp;
  return button;
}

function createMainTable() {
  const { host, scroll } = createHost({ label: "Transactions, February 2026", selectable: true });

  const table = document.createElement("table");
  table.className = "table data-table-table";

  const thead = document.createElement("thead");
  thead.className = "data-table-head";
  const headRow = document.createElement("tr");
  headRow.append(
    selectAllHeader("dt-select-all"),
    sortableHeader("Fecha", "descending", "date"),
    plainHeader("Tipo"),
    plainHeader("Desc."),
    plainHeader("Ctas.", true),
    sortableHeader("Monto", "none", "amount", true),
    plainHeader("Mon."),
    plainHeader("T.C.", true),
    plainHeader("Frec."),
    plainHeader("Categ."),
    plainHeader("Método"),
    plainHeader("Est."),
    plainHeader("Opciones", true),
  );
  thead.append(headRow);

  const tbody = document.createElement("tbody");
  tbody.className = "data-table-body";
  transactions.forEach((row, index) => tbody.append(createRow(row, index)));
  tbody.append(createEditingRow());

  table.append(colgroup([5, 11, 6, 7, 6, 10, 6, 8, 8, 7, 8, 9, 10]), thead, tbody);
  scroll.append(table);
  host.append(
    createBar({ count: "3 selected", total: "ARS 12.340 · USD 10,20", hidden: true }),
    createToTopButton(),
  );
  return host;
}

function createMiniRow(row, selectable, index = 0) {
  const tr = document.createElement("tr");
  tr.className = "data-table-row";
  tr.dataset.id = row.id || `mini-${index + 1}`;
  if (row.selected) tr.setAttribute("data-selected", "true");

  if (selectable) {
    tr.append(checkCell({ label: `Select row ${row.description}, ${row.date}`, checked: Boolean(row.selected) }));
  }
  tr.append(
    primaryCell(row.date),
    descriptionCell(row.description),
    textCell(row.amount, "data-table-cell data-table-cell--numeric"),
    textCell(row.currency),
    actionsCell(row.description),
  );
  return tr;
}

function createMiniTable({ selectable = false, selectAllId = "", rows = [], empty = false } = {}) {
  const table = document.createElement("table");
  table.className = "table data-table-table";

  const thead = document.createElement("thead");
  thead.className = "data-table-head";
  const headRow = document.createElement("tr");
  if (selectable) headRow.append(selectAllHeader(selectAllId));
  headRow.append(plainHeader("Fecha"), plainHeader("Desc."), plainHeader("Monto", true), plainHeader("Mon."), plainHeader("Opciones", true));
  thead.append(headRow);

  const tbody = document.createElement("tbody");
  tbody.className = "data-table-body";
  if (empty) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.className = "data-table-empty";
    td.setAttribute("colspan", "5");
    td.textContent = "No transactions";
    tr.append(td);
    tbody.append(tr);
  } else {
    rows.forEach((row, index) => tbody.append(createMiniRow(row, selectable, index)));
  }

  table.append(thead, tbody);
  return table;
}

function createSelectionDemo() {
  const { host, scroll } = createHost({ label: "Transactions with selection", selectable: true });
  scroll.append(
    createMiniTable({
      selectable: true,
      selectAllId: "dt-select-all-selection",
      rows: [
        { date: "02 Feb 2026", description: "Grocery store", amount: "32.450", currency: "ARS", selected: true },
        { date: "07 Feb 2026", description: "Savings transfer", amount: "120,50", currency: "USD", selected: true },
        { date: "09 Feb 2026", description: "Pharmacy", amount: "18.750", currency: "ARS" },
      ],
    }),
  );
  host.append(createBar({ count: "2 selected", total: "ARS 32.450 · USD 120,50" }));
  return host;
}

function createEmptyDemo() {
  const { host, scroll } = createHost({ label: "Transactions" });
  scroll.append(createMiniTable({ empty: true }));
  return host;
}

function createSimpleDemo() {
  const { host, scroll } = createHost({ label: "Invoices" });
  const table = document.createElement("table");
  table.className = "table data-table-table";

  const thead = document.createElement("thead");
  thead.className = "data-table-head";
  const headRow = document.createElement("tr");
  headRow.append(plainHeader("Fecha"), plainHeader("Desc."), plainHeader("Monto", true));
  thead.append(headRow);

  const tbody = document.createElement("tbody");
  tbody.className = "data-table-body";
  [
    { date: "01 Feb 2026", description: "Invoice 1040", amount: "120.500" },
    { date: "03 Feb 2026", description: "Invoice 1041", amount: "98.200" },
    { date: "06 Feb 2026", description: "Invoice 1042", amount: "210.000" },
    { date: "10 Feb 2026", description: "Invoice 1043", amount: "45,00" },
  ].forEach((row, index) => {
    const tr = document.createElement("tr");
    tr.className = "data-table-row";
    tr.dataset.id = `simple-${index + 1}`;
    tr.append(primaryCell(row.date), descriptionCell(row.description), textCell(row.amount, "data-table-cell data-table-cell--numeric"));
    tbody.append(tr);
  });

  table.append(thead, tbody);
  scroll.append(table);
  return host;
}

function createScrollableDemo() {
  const { host, scroll } = createHost({ label: "Transactions, all months" });
  // Bounded height keeps the scroll inside the table; without --height
  // the table grows with its rows and the page scrolls instead.
  host.style.setProperty("--height", "calc(var(--u) * 90)");

  const descriptions = ["Grocery store", "Salary", "Rent", "Pharmacy", "Interest", "Bookstore"];
  const amounts = ["32.450", "854.200", "385.000", "18.750", "45,00", "24.300"];
  const rows = Array.from({ length: 36 }, (_, index) => ({
    date: `${String((index % 28) + 1).padStart(2, "0")} Feb 2026`,
    description: descriptions[index % descriptions.length],
    amount: amounts[index % amounts.length],
    currency: index % 3 === 2 ? "USD" : "ARS",
  }));
  scroll.append(createMiniTable({ rows }));
  return host;
}

// Makes the Default demo functional the way a consumer page would:
// edit swaps the row cells, delete removes the row, the selection bar
// acts on the selection, a clickable value toggles status, and sort
// reorders with the comparators defined here per column.
function wireMainDemo(host) {
  const tbody = host.querySelector(".data-table-body");
  const byId = new Map(transactions.map((row, index) => [`tx-${index + 1}`, row]));
  const originalOrder = [...tbody.querySelectorAll(".data-table-row[data-id]")].map((r) => r.dataset.id);
  let editingId = null;

  const rowEl = (id) => tbody.querySelector(`.data-table-row[data-id="${id}"]`);
  const checkedOf = (tr) => Boolean(tr?.querySelector("input[type='checkbox']")?.checked);

  const revertEditing = () => {
    const data = byId.get(editingId);
    const tr = editingId ? rowEl(editingId) : null;
    if (data && tr) tr.replaceChildren(...readCells(data, checkedOf(tr)));
    editingId = null;
  };

  // Capture phase: swap read cells for inputs, stop the controller's own
  // edit handling (the clicked button leaves the row), then start the
  // edit explicitly so the snapshot reads the new inputs.
  host.addEventListener(
    "click",
    (event) => {
      const editBtn = event.target.closest?.('[data-action="edit"]');
      const tr = editBtn?.closest(".data-table-row");
      const data = tr && byId.get(tr.dataset.id);
      if (!tr || !data) return;
      event.stopPropagation();
      editingId = tr.dataset.id;
      tr.replaceChildren(...editCells(data, checkedOf(tr)));
      DataTable.of(host)?.startEdit(tr.dataset.id);
    },
    true,
  );

  host.addEventListener("click", (event) => {
    if (event.target.closest?.('[data-action="cancel-edit"]')) revertEditing();
  });

  host.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && editingId) revertEditing();
  });

  host.addEventListener("datatablesaved", (event) => {
    const { id, values } = event.detail;
    const data = byId.get(id);
    if (!data) return;
    for (const field of ["date", "type", "description", "accounts", "amount", "currency", "frequency", "category"]) {
      if (values[field] != null) data[field] = values[field];
    }
    const tr = rowEl(id);
    if (tr) tr.replaceChildren(...readCells(data, checkedOf(tr)));
    editingId = null;
  });

  host.addEventListener("datatableaction", (event) => {
    const { action, id } = event.detail;
    const ctrl = DataTable.of(host);
    if (action === "delete") {
      rowEl(id)?.remove();
      if (editingId === id) editingId = null;
      ctrl?.setSelectedIds(ctrl.getSelectedIds());
    } else if (action === "delete-selected") {
      tbody.querySelectorAll('[data-selected="true"]').forEach((r) => r.remove());
      ctrl?.clearSelection();
    } else if (action === "clear-selection") {
      ctrl?.clearSelection();
    } else if (action === "toggle-status") {
      const data = byId.get(id);
      if (!data) return;
      data.status = data.status === "Confirmado" ? "Pendiente" : "Confirmado";
      const btn = rowEl(id)?.querySelector('[data-action="toggle-status"]');
      if (btn) btn.textContent = data.status;
    }
  });

  // The consumer owns the sort method per column and reorders the rows.
  const parseAmount = (value) => Number(value.replace(/\./g, "").replace(",", "."));
  const comparators = {
    date: (a, b) => Date.parse(a.date) - Date.parse(b.date),
    amount: (a, b) => parseAmount(a.amount) - parseAmount(b.amount),
  };
  host.addEventListener("datatablesortchange", (event) => {
    const { key, direction } = event.detail;
    const ids = originalOrder.filter((rowId) => byId.has(rowId));
    const ordered =
      direction && comparators[key]
        ? ids
            .map((rowId) => ({ rowId, data: byId.get(rowId) }))
            .sort((x, y) => comparators[key](x.data, y.data) * (direction === "descending" ? -1 : 1))
            .map((entry) => entry.rowId)
        : ids;
    for (const rowId of ordered) {
      const tr = rowEl(rowId);
      if (tr) tbody.append(tr);
    }
    const editingRow = tbody.querySelector('[data-id="tx-editing"]');
    if (editingRow) tbody.append(editingRow);
  });
}

export default {
  title: "Data/DataTable",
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
    root.style.maxWidth = "calc(var(--u) * 320)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 6)";
    examples.style.minWidth = "0";

    const mainDemo = createMainTable();
    examples.append(
      cell("Default", mainDemo),
      cell("Selection bar", createSelectionDemo()),
      cell("Empty", createEmptyDemo()),
      cell("Simple", createSimpleDemo()),
      cell("Scrollable", createScrollableDemo()),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Tabla de datos genérica con scroll, selección, orden, edición inline y estados.</p>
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
              ${apiRow("Base", "data-table / data-selectable", "Host; variante seleccionable con <code>data-selectable</code>.")}
              ${apiRow("Estructura", "data-table-scroll / data-table-head / data-table-body / data-table-row / data-table-cell", "Región con scroll enfocable, thead/tbody y celdas; una línea por fila, border solo bajo el header.")}
              ${apiRow("Anchos", "colgroup &gt; col style=&quot;width:N%&quot;", "Porcentaje asignable por columna; las columnas sin porcentaje reparten el resto en partes iguales. La tabla ocupa siempre el 100%. Ancho mínimo con <code>--width</code>.")}
              ${apiRow("Altura", "--height", "Sin altura la tabla crece con el contenido y scrollea la página. Con <code>--height</code> el scroll queda adentro de la tabla (demo Scrollable).")}
              ${apiRow("Alineación", "data-table-cell--numeric / data-table-head-cell--numeric", "Columnas numéricas a la derecha en header y celdas; el resto a la izquierda.")}
              ${apiRow("Selección", 'data-selected="true" / data-table-bar / bar-count / bar-total', "Fila seleccionada y barra de selección; oculta con <code>hidden</code> hasta seleccionar.")}
              ${apiRow("Orden", 'th[data-sort-key] / data-table-sort / aria-sort', "El consumidor pasa el método de orden por columna, un comparador por <code>data-sort-key</code>, y reordena las filas al recibir <code>datatablesortchange</code>.")}
              ${apiRow("Edición", 'data-editing="true" / input / select.native-select / data-table-inline-actions', "Fila editable con componentes Input y NativeSelect; acciones Save/Cancel.")}
              ${apiRow("Estados", 'data-highlighted="true" / data-table-empty / badge', "Fila destacada y estado vacío con colspan. Pills con el componente Badge; sin acentos.")}
              ${apiRow("JS", "DataTable.init/of/destroy", "Inicializa selección, orden, edición inline, scroll infinito y resaltado.")}
              ${apiRow("Eventos", "datatablesortchange / datatableselectionchange / datatableaction / datatableloadmore / datatablesaved", "Cualquier elemento con <code>data-action</code> dentro de una fila, incluidos los valores clickeables, emite <code>datatableaction</code>. Las mutaciones las maneja el consumidor.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    wireMainDemo(mainDemo);
    DataTable.init(root);
    return root;
  },
};
