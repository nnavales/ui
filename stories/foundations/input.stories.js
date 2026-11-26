// Foundations/Input — CSS-only text controls.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);width:260px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const input = ({ cls = "", attrs = "", placeholder = "Enter value" }) =>
  `<input class="input${cls ? " " + cls : ""}" placeholder="${placeholder}" ${attrs}>`;

export default {
  title: "Foundations/Input",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(input({}), "width:320px") };
export const Secondary = { render: () => view(input({ cls: "input-secondary" }), "width:320px") };
export const Large = { render: () => view(input({ cls: "input-lg" }), "width:320px") };
export const Disabled = { render: () => view(input({ attrs: "disabled value=\"Locked\"" }), "width:320px") };
export const Invalid = {
  render: () => view(input({ cls: "input-invalid", attrs: 'aria-invalid="true" value="bad value"' }), "width:320px"),
};
export const Required = {
  render: () =>
    view(`<label class="label label-required">Email</label>${input({ attrs: "required", placeholder: "you@example.com" })}`, "display:flex;flex-direction:column;gap:8px;width:320px"),
};
export const File = { render: () => view(`<input class="input" type="file">`, "width:320px") };

export const Gallery = {
  render: () => {
    const variants = [
      { label: "Default", cls: "" },
      { label: "Secondary", cls: "input-secondary" },
      { label: "Large", cls: "input-lg" },
      { label: "Invalid", cls: "input-invalid", attrs: 'aria-invalid="true"' },
      { label: "Disabled", cls: "", attrs: "disabled" },
      { label: "Required", cls: "", attrs: "required" },
    ];
    return view(
      `<div style="display:flex;flex-wrap:wrap;gap:16px">${variants
        .map((variant) => cell(variant.label, input(variant)))
        .join("")}${cell("File", `<input class="input" type="file">`)}${cell(
        "Secondary + invalid",
        input({ cls: "input-secondary input-invalid", attrs: 'data-invalid value="bad"' }),
      )}</div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
