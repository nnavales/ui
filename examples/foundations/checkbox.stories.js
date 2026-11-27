// Foundations/Checkbox — CSS-only native input styled with an appearance reset.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);min-width:calc(var(--u) * 37.5)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const checkbox = ({ cls = "", attrs = "", label = "Option" }) =>
 `<label class="label"><input class="checkbox${cls ?" " + cls : ""}" type="checkbox" ${attrs}>${label}</label>`;

export default {
 title: "Foundations/Checkbox",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(checkbox({})) };

export const Secondary = { render: () => view(checkbox({ cls: "checkbox-secondary" })) };
export const Checked = { render: () => view(checkbox({ attrs: "checked" })) };
export const Disabled = { render: () => view(checkbox({ attrs: "disabled" })) };
export const Invalid = { render: () => view(checkbox({ attrs: 'aria-invalid="true"', label: "Invalid" })) };
