// Foundations/Grid — CSS-only intrinsic responsive columns (auto-fit, --u * 60 min).

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const tilesN = (count) =>
 Array.from({ length: count }, (_, index) =>
 `<div style="padding:calc(var(--u) * 4);background:var(--surface);border-radius:var(--radius)">Tile ${index + 1}</div>`,
 ).join("");

const tiles = tilesN(6);

export default {
 title: "Foundations/Grid",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<div class="grid" style="width:100%">${tiles}</div>`, "width:calc(var(--u) * 180);max-width:100%") };

export const Narrow = { render: () => view(`<div class="grid">${tiles}</div>`, "width:calc(var(--u) * 75)") };

export const Gallery = {
 render: () =>
 view(
 [
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:100%"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Wide (auto-fit columns)</span><div class="grid">${tiles}</div></div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 75)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Narrow (single column)</span><div class="grid">${tilesN(3)}</div></div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);align-items:flex-start;padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
