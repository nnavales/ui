import { Icons } from "ui-library";
// Foundations/NativeSelect — CSS-only author markup. NativeSelect is an
// internal auto-init API; stories author the wrapper and chevron themselves
// and never call window.NativeSelect.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);width:260px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const options = ["Choose a framework", "Vanilla JS", "TypeScript", "Web Components"]
  .map((label, index) => `<option${index === 0 ? " selected disabled" : ""}>${label}</option>`)
  .join("");

const select = ({ cls = "", attrs = "" }) =>
  `<div class="native-select-wrapper"><select class="native-select${cls ? " " + cls : ""}" ${attrs}>${options}</select>` +
  `${Icons.create("chevronDown", "native-select-icon").outerHTML}</div>`;

export default {
  title: "Foundations/NativeSelect",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(select({}), "width:320px") };
export const Large = { render: () => view(select({ cls: "native-select-lg" }), "width:320px") };
export const Secondary = { render: () => view(select({ cls: "native-select-secondary" }), "width:320px") };
export const Disabled = { render: () => view(select({ attrs: "disabled" }), "width:320px") };
export const Invalid = {
  render: () => view(select({ attrs: 'aria-invalid="true"' }), "width:320px"),
};

export const Gallery = {
  render: () => {
    const variants = [
      { label: "Default", cls: "" },
      { label: "Large", cls: "native-select-lg" },
      { label: "Secondary", cls: "native-select-secondary" },
      { label: "Invalid", cls: "", attrs: 'data-invalid' },
      { label: "Disabled", cls: "", attrs: "disabled" },
    ];
    return view(
      `<div style="display:flex;flex-wrap:wrap;gap:16px">${variants
        .map((variant) => cell(variant.label, select(variant)))
        .join("")}${cell("Secondary + invalid", select({ cls: "native-select-secondary", attrs: 'aria-invalid="true"' }))}</div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
