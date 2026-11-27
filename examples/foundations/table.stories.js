// Foundations/Table — CSS-only table with header/footer and optional caption.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:100%">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const head = `<tr class="table-row"><th class="table-head" scope="col">Name</th><th class="table-head" scope="col">Status</th><th class="table-head" scope="col">Amount</th></tr>`;
const body = [
 ["Alpha", "Active", "$120"],
 ["Beta", "Pending", "$80"],
 ["Gamma", "Closed", "$45"],
]
 .map(
 ([name, status, amount]) =>
 `<tr class="table-row"><td class="table-cell">${name}</td><td class="table-cell">${status}</td><td class="table-cell">${amount}</td></tr>`,
 )
 .join("");

const table = ({ caption = "", footer = false }) =>
 `<table class="table">${caption ? `<caption class="table-caption">${caption}</caption>` : ""}` +
 `<thead class="table-header">${head}</thead><tbody>${body}</tbody>` +
 (footer
 ? `<tfoot class="table-footer"><tr class="table-row"><td class="table-cell">Total</td><td class="table-cell"></td><td class="table-cell">$245</td></tr></tfoot>`
 : "") +
 `</table>`;

export default {
 title: "Foundations/Table",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(table({}), "width:calc(var(--u) * 130);max-width:100%") };
export const Caption = {
 render: () => view(table({ caption: "Recent invoices" }), "width:calc(var(--u) * 130);max-width:100%"),
};
export const HeaderAndFooter = {
 render: () => view(table({ caption: "Recent invoices", footer: true }), "width:calc(var(--u) * 130);max-width:100%"),
};

export const Gallery = {
 render: () =>
 view(
 [
 cell("Default", table({})),
 cell("With caption", table({ caption: "Recent invoices" })),
 cell("With footer", table({ caption: "Recent invoices", footer: true })),
 ].join(""),
 "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4);width:100%",
 ),
 parameters: { layout: "fullscreen" },
};
