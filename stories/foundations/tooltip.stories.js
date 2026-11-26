import { Icons } from "ui-library";
// Foundations/Tooltip — CSS-only. Open state is authored with data-open;
// tooltip-content is position:fixed by default, so static previews pin it
// absolutely under the trigger with an inline style.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:24px;border:1px solid var(--border);border-radius:var(--radius);min-width:220px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const tooltip = ({ open = false, text = "Helpful context for this control" } = {}) =>
  `<span class="tooltip"${open ? " data-open" : ""}><button class="btn btn-sm">Hover me</button>` +
  `<span class="tooltip-content" style="position:absolute;inset-block-start:calc(100% + 6px);inset-inline-start:0">${text}</span></span>`;

export default {
  title: "Foundations/Tooltip",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(tooltip(), "padding:48px") };
export const Open = { render: () => view(tooltip({ open: true }), "padding:48px") };
export const OnIcon = {
  render: () =>
    view(
      `<span class="tooltip" data-open><button class="btn btn-icon btn-ghost" aria-label="Information">${Icons.create("infoCircle").outerHTML}</button>` +
        `<span class="tooltip-content" style="position:absolute;inset-block-start:calc(100% + 6px);inset-inline-start:0">More information</span></span>`,
      "padding:48px",
    ),
};
export const InsideCard = {
  render: () =>
    view(`<div class="card" style="padding:48px;width:320px">${tooltip({ open: true })}</div>`),
};

export const Gallery = {
  render: () =>
    view(
      [
        cell("Closed", tooltip()),
        cell("Open (data-open)", tooltip({ open: true })),
        cell("Long text", tooltip({ open: true, text: "A longer tooltip that wraps across several lines and stays within the max width." })),
        cell("On icon", `<span class="tooltip" data-open><button class="btn btn-icon btn-ghost" aria-label="Info">${Icons.create("infoCircle").outerHTML}</button><span class="tooltip-content" style="position:absolute;inset-block-start:calc(100% + 6px);inset-inline-start:0">Icon tooltip</span></span>`),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:16px;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
