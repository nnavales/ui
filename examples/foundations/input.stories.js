// Foundations/Input — CSS-only text controls.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 65)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const input = ({ cls = "", attrs = "", placeholder = "Enter value" }) =>
 `<input class="input${cls ?" " + cls : ""}" placeholder="${placeholder}" ${attrs}>`;

export default {
 title: "Foundations/Input",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(input({}), "width:calc(var(--u) * 80)") };
export const Secondary = { render: () => view(input({ cls: "input-secondary" }), "width:calc(var(--u) * 80)") };
export const Required = {
 render: () =>
 view(`<label class="label label-required">Email</label>${input({ attrs: "required", placeholder: "you@example.com" })}`, "display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 80)"),
};
export const File = { render: () => view(`<input class="input" type="file">`, "width:calc(var(--u) * 80)") };

export const Gallery = {
 render: () => {
 const variants = [
 { label: "Default",  },
 { label: "Secondary", cls: "input-secondary" },
 { label: "Large",  },
 { label: "Invalid", cls: "input-invalid", attrs: 'aria-invalid="true"' },
 { label: "Disabled", attrs: "disabled" },
 { label: "Required", attrs: "required" },
 ];
 return view(
 `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4)">${variants
 .map((variant) => cell(variant.label, input(variant)))
 .join("")}${cell("File", `<input class="input" type="file">`)}${cell(
 "Secondary + invalid",
 input({ cls: "input-secondary input-invalid", attrs: 'data-invalid value="bad"' }),
 )}</div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
