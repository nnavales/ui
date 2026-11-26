import { Textarea } from "ui-library";
// Foundations/Textarea — JS-backed resize grip. Textarea.init(root) wires the
// grip; beforeEach returns a cleanup that calls Textarea.destroy(host).

let host = null;

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  host = root;
  Textarea.init(root);
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);width:280px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const textarea = ({ cls = "", attrs = "", placeholder = "Write a message…" }) =>
  `<div class="textarea-wrapper"><textarea class="textarea${cls ? " " + cls : ""}" placeholder="${placeholder}" ${attrs}></textarea></div>`;

export default {
  title: "Foundations/Textarea",
  parameters: { layout: "centered" },
  beforeEach: () => () => {
    if (host) Textarea.destroy(host);
    host = null;
  },
};

export const Default = { render: () => view(textarea({}), "width:320px") };
export const Secondary = { render: () => view(textarea({ cls: "textarea-secondary" }), "width:320px") };
export const Disabled = { render: () => view(textarea({ attrs: "disabled", placeholder: "Unavailable" }), "width:320px") };
export const Invalid = {
  render: () => view(textarea({ cls: "textarea-invalid", attrs: 'aria-invalid="true"', placeholder: "Invalid input" }), "width:320px"),
};
export const Resize = {
  render: () => {
    const root = view(textarea({ attrs: 'style="min-height:160px"', placeholder: "Drag the bottom-right grip to resize" }), "width:320px");
    return root;
  },
};

export const Gallery = {
  render: () => {
    const variants = [
      { label: "Default", cls: "" },
      { label: "Secondary", cls: "textarea-secondary" },
      { label: "Invalid", cls: "", attrs: 'aria-invalid="true"' },
      { label: "Disabled", cls: "", attrs: "disabled" },
    ];
    return view(
      `<p style="margin:0 0 12px;font-size:12px;color:var(--muted-foreground)">The resize grip is injected by Textarea.init and hidden for disabled controls.</p>` +
        `<div style="display:flex;flex-wrap:wrap;gap:16px">${variants
          .map((variant) => cell(variant.label, textarea(variant)))
          .join("")}</div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
