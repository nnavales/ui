// Foundations/Checkbox — CSS-only native input styled with an appearance reset.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);min-width:150px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const checkbox = ({ cls = "", attrs = "", label = "Option" }) =>
  `<label class="label"><input class="checkbox${cls ? " " + cls : ""}" type="checkbox" ${attrs}>${label}</label>`;

export default {
  title: "Foundations/Checkbox",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(checkbox({})) };
export const Large = { render: () => view(checkbox({ cls: "checkbox-lg" })) };
export const Secondary = { render: () => view(checkbox({ cls: "checkbox-secondary" })) };
export const Checked = { render: () => view(checkbox({ attrs: "checked" })) };
export const Disabled = { render: () => view(checkbox({ attrs: "disabled" })) };
export const Invalid = { render: () => view(checkbox({ attrs: 'aria-invalid="true"', label: "Invalid" })) };

export const Gallery = {
  render: () => {
    const tones = [
      { label: "Default", cls: "" },
      { label: "Secondary", cls: "checkbox-secondary" },
    ];
    const states = [
      { label: "Unchecked", attrs: "" },
      { label: "Checked", attrs: "checked" },
      { label: "Disabled", attrs: "disabled" },
      { label: "Disabled checked", attrs: "disabled checked" },
      { label: "Invalid", attrs: 'aria-invalid="true"' },
      { label: "Invalid checked", attrs: 'data-invalid checked' },
    ];
    const matrix = tones
      .map((tone) => {
        const cells = states
          .map((state) => {
            const spec = { ...tone, ...state, label: state.label };
            return cell(state.label, checkbox(spec));
          })
          .join("");
        return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><strong style="width:80px;font-size:12px">${tone.label}</strong>${cells}</div>`;
      })
      .join("");
    return view(
      `<div style="display:flex;flex-direction:column;gap:12px">${matrix}` +
        `<div style="display:flex;gap:8px">${cell("Default size", checkbox({ label: "16px" }))}${cell("Large size", checkbox({ cls: "checkbox-lg", label: "20px" }))}</div></div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
