// Foundations/Grid — CSS-only intrinsic responsive columns (auto-fit, 240px min).

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const tilesN = (count) =>
  Array.from({ length: count }, (_, index) =>
    `<div style="padding:16px;background:var(--surface);border-radius:var(--radius)">Tile ${index + 1}</div>`,
  ).join("");

const tiles = tilesN(6);

export default {
  title: "Foundations/Grid",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<div class="grid" style="width:100%">${tiles}</div>`, "width:720px;max-width:100%") };

export const Narrow = { render: () => view(`<div class="grid">${tiles}</div>`, "width:300px") };

export const Gallery = {
  render: () =>
    view(
      [
        `<div style="display:flex;flex-direction:column;gap:8px;width:100%"><span style="font-size:11px;color:var(--muted-foreground)">Wide (auto-fit columns)</span><div class="grid">${tiles}</div></div>`,
        `<div style="display:flex;flex-direction:column;gap:8px;width:300px"><span style="font-size:11px;color:var(--muted-foreground)">Narrow (single column)</span><div class="grid">${tilesN(3)}</div></div>`,
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
