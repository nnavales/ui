import { Icons } from "ui-library";
// Foundations/Breadcrumb — CSS-only navigation trail.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const crumb = (label, { current = false, glyph = "", href = "#" } = {}) => {
  const body = glyph ? `${icon(glyph)}<span>${label}</span>` : label;
  return `<li class="breadcrumb-item">${
    current
      ? `<span class="breadcrumb-current" aria-current="page">${body}</span>`
      : `<a class="breadcrumb-link" href="${href}">${body}</a>`
  }</li>`;
};

const trail = (items, separator = "/") =>
  `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">${items
    .map((item, index) =>
      index === items.length - 1
        ? crumb(item.label, item)
        : crumb(item.label, item) +
          `<li class="breadcrumb-separator" aria-hidden="true">${separator}</li>`,
    )
    .join("")}</ol></nav>`;

export default {
  title: "Foundations/Breadcrumb",
  parameters: { layout: "centered" },
};

export const Default = {
  render: () =>
    view(
      trail([
        { label: "Home" },
        { label: "Components" },
        { label: "Breadcrumb", current: true },
      ]),
    ),
};

export const WithIcons = {
  render: () =>
    view(
      trail([
        { label: "Home", glyph: "checkCircle" },
        { label: "Settings", glyph: "search" },
        { label: "Profile", current: true },
      ]),
    ),
};

export const Ellipsis = {
  render: () =>
    view(
      `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">` +
        crumb({ label: "Home" }.label) +
        `<li class="breadcrumb-separator" aria-hidden="true">/</li>` +
        `<li class="breadcrumb-item"><span class="breadcrumb-ellipsis" aria-hidden="true">•••</span></li>` +
        `<li class="breadcrumb-separator" aria-hidden="true">/</li>` +
        crumb("Current page", { current: true }) +
        `</ol></nav>`,
    ),
};

export const Gallery = {
  render: () =>
    view(
      [
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Default</span>${trail([{ label: "Home" }, { label: "Docs" }, { label: "Breadcrumb", current: true }])}</div>`,
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">With icons</span>${trail([{ label: "Home", glyph: "checkCircle" }, { label: "Gallery", current: true, glyph: "search" }])}</div>`,
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Ellipsis</span><nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">${crumb("Home")}<li class="breadcrumb-separator">/</li><li class="breadcrumb-item"><span class="breadcrumb-ellipsis">•••</span></li><li class="breadcrumb-separator">/</li>${crumb("Detail", { current: true })}</ol></nav></div>`,
      ].join(""),
      "display:flex;flex-direction:column;gap:24px;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
