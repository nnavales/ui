import { Card } from "ui-library";
// Foundations/Card — data-card markup is hydrated by Card.init(root) at render.
// Image/row/list variations are authored directly from the CSS utility classes.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 Card.init(root);
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 85)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const dataCard = (title, description, content, footer = "") =>
 `<div data-card data-title="${title}" data-description="${description}">` +
 `<div data-card-content>${content}</div>${footer ? `<div data-card-footer>${footer}</div>` : ""}</div>`;

const imageCard = () =>
 `<div class="card"><img class="card-image" alt="Abstract cover" src="data:image/svg+xml;utf8,${encodeURIComponent(
 '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#4f6a8a"/><circle cx="240" cy="50" r="40" fill="#e9eef5" opacity="0.6"/></svg>',
 )}">` +
 `<div class="card-header"><h3 class="card-title">Image card</h3><p class="card-description">Cover image uses .card-image.</p></div>` +
 `<div class="card-content">Body content.</div></div>`;

const rowCard = () =>
 `<div class="card"><div class="card-content card-row"><div><strong class="card-title">Row card</strong><p class="card-description">Inline layout</p></div><button class="btn">Action</button></div></div>`;

const listCard = () =>
 `<div class="card"><div class="card-header"><h3 class="card-title">List card</h3><p class="card-description">Three selectable rows</p></div>` +
 `<div class="card-content card-list">${["First", "Second", "Third"]
 .map((label) => `<button class="card-list-item"><span>${label}</span><span aria-hidden="true">›</span></button>`)
 .join("")}</div><div class="card-footer"><button class="btn btn-ghost">View all</button></div></div>`;

export default {
 title: "Foundations/Card",
 parameters: { layout: "centered" },
};

export const Default = {
 render: () => view(dataCard("Card title", "A short description.", "Card body content.", `<button class="btn">Action</button>`), "width:calc(var(--u) * 90)"),
};

export const Secondary = {
 render: () =>
 view(
 `<div class="card card-secondary"><div class="card-header"><h3 class="card-title">Secondary card</h3><p class="card-description">Uses the opposite background tone.</p></div><div class="card-content">Body content.</div></div>`,
 "width:calc(var(--u) * 90)",
 ),
};

export const WithImage = { render: () => view(imageCard(), "width:calc(var(--u) * 90)") };
export const Row = { render: () => view(rowCard(), "width:calc(var(--u) * 90)") };
export const List = { render: () => view(listCard(), "width:calc(var(--u) * 90)") };

export const Gallery = {
 render: () =>
 view(
 [
 cell("Default (data-card)", dataCard("Card title", "Short description.", "Body content.", `<button class="btn">Action</button>`)),
 cell("Secondary", `<div class="card card-secondary"><div class="card-header"><h3 class="card-title">Secondary</h3><p class="card-description">Opposite tone</p></div><div class="card-content">Body</div></div>`),
 cell("Image", imageCard()),
 cell("Row", rowCard()),
 cell("List", listCard()),
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
