import { Icons } from "ui-library";
// Foundations/Button — CSS-only. Hover is represented statically with
// aria-expanded="true" (the same selector the CSS uses); focus is an
// illustrative ring because button.css intentionally has no focus rule.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--border);border-radius:var(--radius);min-width:140px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const button = ({ label, cls = "", attrs = "", body }) =>
  `<button class="btn${cls ? " " + cls : ""}" ${attrs}>${body ?? label}</button>`;

export default {
  title: "Foundations/Button",
  parameters: { layout: "centered" },
};

export const Default = {
  render: () => view(button({ label: "Button" })),
};

export const Variants = {
  render: () =>
    view(
      [
        button({ label: "Default" }),
        button({ label: "Ghost", cls: "btn-ghost" }),
        button({ label: "Secondary", cls: "btn-secondary" }),
        button({ label: "Destructive", cls: "btn-destructive" }),
        button({ label: "Action", cls: "btn-action" }),
        `<a class="btn btn-link" href="#">Link</a>`,
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:8px;align-items:center",
    ),
};

export const Sizes = {
  render: () =>
    view(
      [
        button({ label: "Small", cls: "btn-sm" }),
        button({ label: "Large", cls: "btn-lg" }),
        button({
          cls: "btn-icon btn-ghost",
          attrs: 'aria-label="Search"',
          body: icon("search"),
        }),
        button({
          cls: "btn-between",
          attrs: 'style="width:220px"',
          body: `<span>Between</span>${icon("chevronDown")}`,
        }),
        button({
          cls: "btn-start",
          attrs: 'style="width:220px"',
          body: `${icon("chevronLeft")}<span>Start</span>`,
        }),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:8px;align-items:center",
    ),
};

export const Block = {
  render: () =>
    view(button({ label: "Block button", cls: "btn-block" }), "width:320px"),
};

export const Disabled = {
  render: () =>
    view(
      [
        button({ label: "Disabled attribute", attrs: "disabled" }),
        button({ label: "aria-disabled", attrs: 'aria-disabled="true"' }),
        button({ label: "data-disabled", attrs: "data-disabled" }),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:8px;align-items:center",
    ),
};

export const HoverAndFocusHints = {
  render: () =>
    view(
      [
        cell("Hover / expanded", button({ label: "Hover", attrs: 'aria-expanded="true"' })),
        cell(
          "Focus (illustrative ring)",
          button({ label: "Focus", attrs: 'style="outline:2px solid var(--ring);outline-offset:2px"' }),
        ),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:12px",
    ),
};

export const Gallery = {
  render: () => {
    const variants = [
      { label: "Default", cls: "" },
      { label: "Ghost", cls: "btn-ghost" },
      { label: "Secondary", cls: "btn-secondary" },
      { label: "Destructive", cls: "btn-destructive" },
      { label: "Action", cls: "btn-action" },
      { label: "Link", cls: "btn-link" },
    ];
    const states = [
      { label: "Default", attrs: "", body: undefined },
      { label: "Small", attrs: "", body: undefined, extra: "btn-sm" },
      { label: "Large", attrs: "", body: undefined, extra: "btn-lg" },
      { label: "Disabled", attrs: "disabled" },
      { label: "Hover", attrs: 'aria-expanded="true"' },
    ];
    const markup = variants
      .map((variant) => {
        const cells = states
          .map((state) => {
            const spec = { ...variant, ...state, cls: [variant.cls, state.extra].filter(Boolean).join(" ") };
            return cell(spec.label, button(spec));
          })
          .join("");
        return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><strong style="width:90px;font-size:12px">${variant.label}</strong>${cells}</div>`;
      })
      .join("");
    return view(
      [
        `<p style="margin:0 0 12px;font-size:12px;color:var(--muted-foreground)">Hover uses aria-expanded="true"; keyboard focus has no dedicated rule in button.css.</p>`,
        `<div style="display:flex;flex-direction:column;gap:12px">${markup}</div>`,
        cell("Icon", button({ cls: "btn-icon btn-ghost", attrs: 'aria-label="Copy"', body: icon("copy") })),
        cell("Between", button({ cls: "btn-between", attrs: 'style="width:200px"', body: `<span>Between</span>${icon("chevronDown")}` })),
        cell("Block", button({ cls: "btn-block", label: "Block" })),
      ].join(""),
      "display:flex;flex-direction:column;gap:12px;padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
