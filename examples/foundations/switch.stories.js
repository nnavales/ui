// Foundations/Switch — CSS-only checkbox styled as a track and knob.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);min-width:calc(var(--u) * 37.5)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const toggle = ({ cls = "", attrs = "", label = "Enabled" }) =>
 `<label class="label"><input class="switch${cls ?" " + cls : ""}" type="checkbox" role="switch" ${attrs}>${label}</label>`;

export default {
 title: "Foundations/Switch",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(toggle({})) };

export const Secondary = { render: () => view(toggle({ cls: "switch-secondary" })) };
export const Checked = { render: () => view(toggle({ attrs: "checked" })) };
export const Disabled = { render: () => view(toggle({ attrs: "disabled" })) };
export const Invalid = { render: () => view(toggle({ attrs: 'aria-invalid="true"', label: "Invalid" })) };
