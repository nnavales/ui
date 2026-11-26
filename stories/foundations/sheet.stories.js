import { Icons } from "ui-library";
// Foundations/Sheet — CSS-only fixed panels. The transform on .frame makes
// fixed descendants position against the compact preview instead of the viewport.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const frame = (markup, height = 220) =>
  `<div style="position:relative;transform:translateZ(0);width:100%;height:${height}px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius);background:var(--bg)">${markup}</div>`;

const cell = (label, markup, height = 220) =>
  `<div style="display:flex;flex-direction:column;gap:8px;width:460px;max-width:100%"><span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${frame(markup, height)}</div>`;

const sheet = ({ side = "right", floating = false, withFooter = false }) =>
  `<aside class="sheet sheet-${side}${floating ? " sheet-floating" : ""}">` +
  `<button class="btn btn-icon btn-ghost sheet-close" aria-label="Close">${icon("x")}</button>` +
  `<div class="sheet-header"><h2 class="sheet-title">Sheet title</h2><p class="sheet-description">A short description of this panel.</p></div>` +
  `<div class="sheet-content">Panel content goes here. The sheet is a fixed, scrollable surface.</div>` +
  (withFooter
    ? `<div class="sheet-footer"><button class="btn btn-ghost">Cancel</button><button class="btn btn-action">Save</button></div>`
    : "") +
  `</aside>`;

export default {
  title: "Foundations/Sheet",
  parameters: { layout: "fullscreen" },
};

export const Right = { render: () => view(frame(sheet({})), "width:100%") };
export const Left = { render: () => view(frame(sheet({ side: "left" })), "width:100%") };
export const Top = { render: () => view(frame(sheet({ side: "top" })), "width:100%") };
export const Bottom = { render: () => view(frame(sheet({ side: "bottom" })), "width:100%") };
export const Floating = {
  render: () => view(frame(sheet({ side: "right", floating: true, withFooter: true })), "width:100%"),
};

export const Gallery = {
  render: () =>
    view(
      [
        cell("Right", sheet({})),
        cell("Left", sheet({ side: "left" })),
        cell("Top", sheet({ side: "top" })),
        cell("Bottom", sheet({ side: "bottom" })),
        cell("Floating + footer", sheet({ side: "right", floating: true, withFooter: true })),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:16px;padding:16px",
    ),
};
