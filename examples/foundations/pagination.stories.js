import { Icons as UIIcons } from "ui-library";
// Foundations/Pagination — CSS-only pager; active/disabled are data attributes.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name) => UIIcons.create(name).outerHTML;

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);min-width:calc(var(--u) * 80)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const item = (content) => `<li class="pagination-item">${content}</li>`;

const pager = ({ icons = false, rows = false } = {}) => {
 const previous = `<button class="pagination-previous"${icons ? "" : ' data-disabled'}>${icon("chevronLeft")}<span class="pagination-label">Previous</span></button>`;
 const next = `<button class="pagination-next">${icon("chevronRight")}<span class="pagination-label">Next</span></button>`;
 const links = [1, 2, 3]
 .map((page) => `<a class="pagination-link" href="#"${page === 2 ? " data-active" : ""}>${page}</a>`)
 .map((link) => item(link))
 .join("");
 const ellipsis = item(`<span class="pagination-ellipsis" aria-hidden="true">…</span>`);
 const last = item(`<a class="pagination-link" href="#" data-disabled>12</a>`);
 const list =
 `<nav class="pagination${icons ?" pagination-icons" : ""}" aria-label="Pagination">` +
 `<ul class="pagination-content">${item(previous)}${links}${ellipsis}${last}${item(next)}</ul></nav>`;
 const rowsMarkup = rows
 ? `<div class="pagination-rows"><span class="pagination-rows-per-page"><span class="input-group-text">Rows per page</span><select class="native-select" style="width:calc(var(--u) * 20)"><option>10</option><option>25</option></select></span><span class="input-group-text">1–10 of 120</span></div>`
 : "";
 return list + rowsMarkup;
};

export default {
 title: "Foundations/Pagination",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(pager()) };
export const Icons = { render: () => view(pager({ icons: true })) };
export const WithRows = { render: () => view(pager({ rows: true })) };
export const DisabledItem = {
 render: () =>
 view(`<nav class="pagination" aria-label="Pagination"><ul class="pagination-content"><li class="pagination-item"><button class="pagination-previous" data-disabled>${icon("chevronLeft")}<span class="pagination-label">Previous</span></button></li><li class="pagination-item"><a class="pagination-link" href="#">1</a></li><li class="pagination-item"><button class="pagination-next" data-disabled>${icon("chevronRight")}<span class="pagination-label">Next</span></button></li></ul></nav>`),
};

export const Gallery = {
 render: () =>
 view(
 [
 cell("Default (items, active, ellipsis, disabled)", pager()),
 cell("Icons (labels hidden)", pager({ icons: true })),
 cell("Rows per page", pager({ rows: true })),
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
