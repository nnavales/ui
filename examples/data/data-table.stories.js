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
  check: svgIcon('<path d="M20 6 9 17l-5-5"></path>'),
  x: svgIcon('<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>'),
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
  td.className = "data-table-cell data-table-cell--check";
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

const badgeSpan = (type) => {
  const span = document.createElement("span");
  span.className = "badge";
  span.textContent = type;
  return span;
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

const actionsSpan = (description) => {
  const actions = document.createElement("span");
  actions.className = "data-table-actions";
  actions.append(iconButton(`Edit row: ${description}`, ICONS.edit, "edit"), iconButton(`Delete row: ${description}`, ICONS.trash, "delete"));
  return actions;
};

const actionsCell = (description) => {
  const td = document.createElement("td");
  td.className = "data-table-cell data-table-cell--options";
  td.append(actionsSpan(description));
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

const textSpan = (text, className = "") => {
  const span = document.createElement("span");
  if (className) span.className = className;
  span.textContent = text;
  return span;
};

// One cell, two stacked variants: reading and editing. The controller
// swaps them through the row's data-editing attribute.
const variantCell = (read, edit, className = "data-table-cell") => {
  const td = document.createElement("td");
  td.className = className;
  const readWrap = document.createElement("span");
  readWrap.className = "data-table-read";
  readWrap.append(read);
  const editWrap = document.createElement("span");
  editWrap.className = "data-table-edit";
  editWrap.append(edit);
  td.append(readWrap, editWrap);
  return td;
};

const plainHeader = (text, kind = "") => {
  const th = document.createElement("th");
  th.className = kind ? `data-table-head-cell data-table-head-cell--${kind}` : "data-table-head-cell";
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
  th.className = "data-table-head-cell data-table-head-cell--check";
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

// The header lives in its own table outside the scroll area; the body
// table scrolls beneath it. Both share the same colgroup percentages.
const buildHeadWrap = (headCells, widths) => {
  const wrap = document.createElement("div");
  wrap.className = "data-table-head";
  const table = document.createElement("table");
  table.className = "table data-table-table";
  if (widths) table.append(colgroup(widths));
  const thead = document.createElement("thead");
  const tr = document.createElement("tr");
  tr.append(...headCells);
  thead.append(tr);
  table.append(thead);
  wrap.append(table);
  return wrap;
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
  tr.replaceChildren(...dataRowCells(row, Boolean(row.selected)));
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

const inlineActions = () => {
  const save = iconButton("Save row", ICONS.check, "save-edit");
  const cancel = iconButton("Cancel editing", ICONS.x, "cancel-edit");
  const span = document.createElement("span");
  span.className = "data-table-inline-actions";
  span.append(save, cancel);
  return span;
};

// One row builder for both modes: editable cells stack their read and
// edit variants, and data-editing decides which one shows. Only the
// select and options columns are defined by the component; every other
// column here is consumer markup.
function dataRowCells(data, checked) {
  return [
    checkCell({ label: `Select row ${data.description}, ${data.date}`, checked }),
    variantCell(textSpan(data.date, "data-table-primary"), editingInput("Date", data.date, false, "date")),
    variantCell(badgeSpan(data.type), editingSelect("Type", ["ING", "EGR", "TRF"], data.type, "type")),
    variantCell(textSpan(data.description, "data-table-primary data-table-truncate"), editingInput("Description", data.description, false, "description")),
    variantCell(textSpan(data.accounts), editingInput("Installments", data.accounts, true, "accounts"), "data-table-cell data-table-cell--numeric"),
    variantCell(textSpan(data.amount), editingInput("Amount", data.amount, true, "amount"), "data-table-cell data-table-cell--numeric"),
    variantCell(textSpan(data.currency), editingSelect("Currency", ["ARS", "USD"], data.currency, "currency")),
    rateCell(data.rate),
    variantCell(textSpan(data.frequency, "data-table-truncate"), editingSelect("Frequency", ["Única", "Mensual", "Semanal"], data.frequency, "frequency")),
    variantCell(textSpan(data.category, "data-table-truncate"), editingSelect("Category", ["Alimentación", "Vivienda", "Salud", "Transporte", "Entretenimiento", "Educación", "Ingresos", "Ahorro"], data.category, "category")),
    truncatedCell(data.payment),
    estadoCell(data.status),
    variantCell(actionsSpan(data.description), inlineActions(), "data-table-cell data-table-cell--options"),
  ];
}

const bookstore = {
  date: "15 Feb 2026", type: "EGR", description: "Bookstore", accounts: "1", amount: "24.300",
  currency: "ARS", rate: "—", frequency: "Única", category: "Educación", payment: "Tarjeta", status: "Pendiente",
};

function createEditingRow() {
  const tr = document.createElement("tr");
  tr.className = "data-table-row";
  tr.dataset.id = "tx-editing";
  tr.setAttribute("data-editing", "true");
  tr.replaceChildren(...dataRowCells(bookstore, false));
  return tr;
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
  const widths = [5, 11, 6, 7, 6, 10, 6, 8, 8, 7, 8, 9, 10];

  const headWrap = buildHeadWrap(
    [
      selectAllHeader("dt-select-all"),
      sortableHeader("Fecha", "descending", "date"),
      plainHeader("Tipo"),
      plainHeader("Desc."),
      plainHeader("Ctas.", "numeric"),
      sortableHeader("Monto", "none", "amount", true),
      plainHeader("Mon."),
      plainHeader("T.C.", "numeric"),
      plainHeader("Frec."),
      plainHeader("Categ."),
      plainHeader("Método"),
      plainHeader("Est."),
      plainHeader("Opciones", "options"),
    ],
    widths,
  );

  const table = document.createElement("table");
  table.className = "table data-table-table";
  const tbody = document.createElement("tbody");
  tbody.className = "data-table-body";
  transactions.forEach((row, index) => tbody.append(createRow(row, index)));
  tbody.append(createEditingRow());

  table.append(colgroup(widths), tbody);
  scroll.append(table);
  host.append(
    headWrap,
    scroll,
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
  const headCells = [];
  if (selectable) headCells.push(selectAllHeader(selectAllId));
  headCells.push(plainHeader("Fecha"), plainHeader("Desc."), plainHeader("Monto", "numeric"), plainHeader("Mon."), plainHeader("Opciones", "options"));
  const headWrap = buildHeadWrap(headCells);

  const table = document.createElement("table");
  table.className = "table data-table-table";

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

  table.append(tbody);
  return { headWrap, table };
}

function createSelectionDemo() {
  const { host, scroll } = createHost({ label: "Transactions with selection", selectable: true });
  const { headWrap, table } = createMiniTable({
    selectable: true,
    selectAllId: "dt-select-all-selection",
    rows: [
      { date: "02 Feb 2026", description: "Grocery store", amount: "32.450", currency: "ARS", selected: true },
      { date: "07 Feb 2026", description: "Savings transfer", amount: "120,50", currency: "USD", selected: true },
      { date: "09 Feb 2026", description: "Pharmacy", amount: "18.750", currency: "ARS" },
    ],
  });
  scroll.append(table);
  host.append(headWrap, scroll, createBar({ count: "2 selected", total: "ARS 32.450 · USD 120,50" }));
  return host;
}

function createEmptyDemo() {
  const { host, scroll } = createHost({ label: "Transactions" });
  const { headWrap, table } = createMiniTable({ empty: true });
  scroll.append(table);
  host.append(headWrap, scroll);
  return host;
}

function createSimpleDemo() {
  const { host, scroll } = createHost({ label: "Invoices" });
  const headWrap = buildHeadWrap([plainHeader("Fecha"), plainHeader("Desc."), plainHeader("Monto", "numeric")]);

  const table = document.createElement("table");
  table.className = "table data-table-table";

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

  table.append(tbody);
  scroll.append(table);
  host.append(headWrap, scroll);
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
  const { headWrap, table } = createMiniTable({ rows });
  scroll.append(table);
  host.append(headWrap, scroll);
  return host;
}

// Makes the Default demo functional the way a consumer page would.
// Edit needs no wiring: data-action="edit" is handled by the controller
// through the read/edit variants each cell stacks. Delete removes the
// row, the selection bar acts on the selection, a clickable value
// toggles status, and sort reorders per the comparators below.
function wireMainDemo(host) {
  const tbody = host.querySelector(".data-table-body");
  const byId = new Map(transactions.map((row, index) => [`tx-${index + 1}`, row]));
  const originalOrder = [...tbody.querySelectorAll(".data-table-row[data-id]")].map((r) => r.dataset.id);

  const rowEl = (id) => tbody.querySelector(`.data-table-row[data-id="${id}"]`);
  const checkedOf = (tr) => Boolean(tr?.querySelector("input[type='checkbox']")?.checked);

  // On save the page persists and re-renders from the new values.
  host.addEventListener("datatablesaved", (event) => {
    const { id, values } = event.detail;
    const data = byId.get(id);
    if (!data) return;
    for (const field of ["date", "type", "description", "accounts", "amount", "currency", "frequency", "category"]) {
      if (values[field] != null) data[field] = values[field];
    }
    const tr = rowEl(id);
    if (tr) tr.replaceChildren(...dataRowCells(data, checkedOf(tr)));
  });

  host.addEventListener("datatableaction", (event) => {
    const { action, id } = event.detail;
    const ctrl = DataTable.of(host);
    if (action === "delete") {
      rowEl(id)?.remove();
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
              ${apiRow("Base", "data-table / data-selectable", "Host. Columnas propias: selección (checkbox) y opciones (acciones libres). El resto de las columnas lo define el consumidor.")}
              ${apiRow("Estructura", "data-table-head (tabla de header) / data-table-scroll (tabla de cuerpo)", "El header vive fuera del área scrolleable y no se mueve; el scroll queda solo sobre las filas. Selección y opciones van centradas.")}
              ${apiRow("Anchos", "colgroup &gt; col style=&quot;width:N%&quot;", "Porcentaje asignable por columna; las columnas sin porcentaje reparten el resto en partes iguales. La tabla ocupa siempre el 100%. Ancho mínimo con <code>--width</code>.")}
              ${apiRow("Altura", "--height", "Sin altura la tabla crece con el contenido y scrollea la página. Con <code>--height</code> el scroll queda adentro de la tabla (demo Scrollable).")}
              ${apiRow("Alineación", "data-table-cell--numeric / data-table-head-cell--numeric", "Columnas numéricas a la derecha en header y celdas; el resto a la izquierda.")}
              ${apiRow("Selección", 'data-selected="true" / data-table-bar / bar-count / bar-total', "Fila seleccionada y barra de selección; oculta con <code>hidden</code> hasta seleccionar.")}
              ${apiRow("Orden", 'th[data-sort-key] / data-table-sort / aria-sort', "El consumidor pasa el método de orden por columna, un comparador por <code>data-sort-key</code>, y reordena las filas al recibir <code>datatablesortchange</code>.")}
              ${apiRow("Edición", 'data-editing="true" / data-table-read / data-table-edit', "Cada celda editable apila su variante de lectura y de edición (Input, NativeSelect); <code>data-editing</code> alterna. Enter guarda, Escape cancela y restaura.")}
              ${apiRow("Acciones", 'data-action="edit" / "save-edit" / "cancel-edit"', "En la columna de opciones, edit entra en edición y save/cancel cierran; cualquier otro <code>data-action</code> emite <code>datatableaction</code>.")}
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
