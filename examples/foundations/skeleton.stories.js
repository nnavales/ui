// Foundations/Skeleton — CSS-only loading placeholder (background flips inside
// raised surfaces such as .card, .alert, .empty).

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const lines = (widths) =>
 `<div class="stack">${widths.map((width) => `<span class="skeleton" style="width:${width}"></span>`).join("")}</div>`;

export default {
 title: "Foundations/Skeleton",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<span class="skeleton"></span>`, "width:calc(var(--u) * 80)") };

export const TextLines = {
 render: () => view(lines(["60%", "100%", "100%", "80%"]), "width:calc(var(--u) * 80)"),
};

export const InsideCard = {
 render: () =>
 view(`<div class="card" style="padding:calc(var(--u) * 4)">${lines(["60%", "100%", "90%"])}</div>`, "width:calc(var(--u) * 80)"),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<div class="stack" style="width:calc(var(--u) * 60)"><span class="caption">Single line</span><span class="skeleton"></span></div>`,
 `<div class="stack" style="width:calc(var(--u) * 60)"><span class="caption">Text lines</span>${lines(["60%", "100%", "80%"])}</div>`,
 `<div class="stack" style="width:calc(var(--u) * 60)"><span class="caption">Inside .card (opposite tone)</span><div class="card" style="padding:calc(var(--u) * 4)">${lines(["60%", "100%"])}</div></div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);align-items:flex-start;padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
