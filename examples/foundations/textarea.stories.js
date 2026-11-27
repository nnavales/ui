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
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 70)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const textarea = ({ cls = "", attrs = "", placeholder = "Write a message…" }) =>
 `<div class="textarea-wrapper"><textarea class="textarea${cls ?" " + cls : ""}" placeholder="${placeholder}" ${attrs}></textarea></div>`;

export default {
 title: "Foundations/Textarea",
 parameters: { layout: "centered" },
 beforeEach: () => () => {
 if (host) Textarea.destroy(host);
 host = null;
 },
};

export const Default = { render: () => view(textarea({}), "width:calc(var(--u) * 80)") };
export const Secondary = { render: () => view(textarea({ cls: "textarea-secondary" }), "width:calc(var(--u) * 80)") };
export const Disabled = { render: () => view(textarea({ attrs: "disabled", placeholder: "Unavailable" }), "width:calc(var(--u) * 80)") };
export const Invalid = {
 render: () => view(textarea({ cls: "textarea-invalid", attrs: 'aria-invalid="true"', placeholder: "Invalid input" }), "width:calc(var(--u) * 80)"),
};
export const Resize = {
 render: () => {
 const root = view(textarea({ attrs: 'style="min-height:calc(var(--u) * 40)"', placeholder: "Drag the bottom-right grip to resize" }), "width:calc(var(--u) * 80)");
 return root;
 },
};

export const Gallery = {
 render: () => {
 const variants = [
 { label: "Default",  },
 { label: "Secondary", cls: "textarea-secondary" },
 { label: "Invalid", attrs: 'aria-invalid="true"' },
 { label: "Disabled", attrs: "disabled" },
 ];
 return view(
 `<p style="margin:0 0 calc(var(--u) * 3);font-size:calc(var(--u) * 3);color:var(--muted-foreground)">The resize grip is injected by Textarea.init and hidden for disabled controls.</p>` +
 `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4)">${variants
 .map((variant) => cell(variant.label, textarea(variant)))
 .join("")}</div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
