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
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 60)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Single line</span><span class="skeleton"></span></div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 60)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Text lines</span>${lines(["60%", "100%", "80%"])}</div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 60)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Inside .card (opposite tone)</span><div class="card" style="padding:calc(var(--u) * 4)">${lines(["60%", "100%"])}</div></div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);align-items:flex-start;padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
