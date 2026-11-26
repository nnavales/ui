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

export const Default = { render: () => view(`<span class="skeleton"></span>`, "width:320px") };

export const TextLines = {
  render: () => view(lines(["60%", "100%", "100%", "80%"]), "width:320px"),
};

export const InsideCard = {
  render: () =>
    view(`<div class="card" style="padding:16px">${lines(["60%", "100%", "90%"])}</div>`, "width:320px"),
};

export const Gallery = {
  render: () =>
    view(
      [
        `<div style="display:flex;flex-direction:column;gap:8px;width:240px"><span style="font-size:11px;color:var(--muted-foreground)">Single line</span><span class="skeleton"></span></div>`,
        `<div style="display:flex;flex-direction:column;gap:8px;width:240px"><span style="font-size:11px;color:var(--muted-foreground)">Text lines</span>${lines(["60%", "100%", "80%"])}</div>`,
        `<div style="display:flex;flex-direction:column;gap:8px;width:240px"><span style="font-size:11px;color:var(--muted-foreground)">Inside .card (opposite tone)</span><div class="card" style="padding:16px">${lines(["60%", "100%"])}</div></div>`,
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
