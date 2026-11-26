// Foundations/HoverCard — CSS-only. Open state is authored with data-open;
// content is position:fixed by default, pinned here with an inline style for
// static previews.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:32px;border:1px solid var(--border);border-radius:var(--radius);min-width:260px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const hoverCard = ({ open = false, rich = false } = {}) =>
  `<span class="hover-card"${open ? " data-open" : ""}><button class="btn btn-sm">Hover card</button>` +
  `<span class="hover-card-content" style="position:absolute;inset-block-start:calc(100% + 6px);inset-inline-start:0">` +
  (rich
    ? `<span class="item"><span class="avatar">JD</span><span class="item-content"><span class="item-title">Jamie Doe</span><span class="field-description">Product designer · joined 2024</span></span></span>` +
      `<span class="field-description">Worked on the design system and component library.</span>` +
      `<span class="group"><button class="btn btn-sm btn-action">Follow</button><button class="btn btn-sm btn-ghost">Message</button></span>`
    : `<strong>Card title</strong><span class="field-description">A short description shown on hover.</span>`) +
  `</span></span>`;

export default {
  title: "Foundations/HoverCard",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(hoverCard(), "padding:48px") };
export const Open = { render: () => view(hoverCard({ open: true }), "padding:48px") };
export const RichContent = { render: () => view(hoverCard({ open: true, rich: true }), "padding:48px") };
export const InsideCard = {
  render: () => view(`<div class="card" style="padding:48px;width:360px">${hoverCard({ open: true })}</div>`),
};

export const Gallery = {
  render: () =>
    view(
      [
        cell("Closed", hoverCard()),
        cell("Open (data-open)", hoverCard({ open: true })),
        cell("Rich content", hoverCard({ open: true, rich: true })),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:16px;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
