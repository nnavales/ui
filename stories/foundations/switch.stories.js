// Foundations/Switch — CSS-only checkbox styled as a track and knob.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);min-width:150px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const toggle = ({ cls = "", attrs = "", label = "Enabled" }) =>
  `<label class="label"><input class="switch${cls ? " " + cls : ""}" type="checkbox" role="switch" ${attrs}>${label}</label>`;

export default {
  title: "Foundations/Switch",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(toggle({})) };
export const Large = { render: () => view(toggle({ cls: "switch-lg" })) };
export const Secondary = { render: () => view(toggle({ cls: "switch-secondary" })) };
export const Checked = { render: () => view(toggle({ attrs: "checked" })) };
export const Disabled = { render: () => view(toggle({ attrs: "disabled" })) };
export const Invalid = { render: () => view(toggle({ attrs: 'aria-invalid="true"', label: "Invalid" })) };

export const Gallery = {
  render: () => {
    const tones = [
      { label: "Default", cls: "" },
      { label: "Secondary", cls: "switch-secondary" },
    ];
    const states = [
      { label: "Off", attrs: "" },
      { label: "On", attrs: "checked" },
      { label: "Disabled off", attrs: "disabled" },
      { label: "Disabled on", attrs: "disabled checked" },
      { label: "Invalid", attrs: 'aria-invalid="true"' },
      { label: "Invalid on", attrs: "data-invalid checked" },
    ];
    const matrix = tones
      .map((tone) => {
        const cells = states
          .map((state) => {
            const spec = { ...tone, ...state, label: state.label };
            return cell(state.label, toggle(spec));
          })
          .join("");
        return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><strong style="width:90px;font-size:12px">${tone.label}</strong>${cells}</div>`;
      })
      .join("");
    return view(
      `<div style="display:flex;flex-direction:column;gap:12px">${matrix}` +
        `<div style="display:flex;gap:8px">${cell("Default size", toggle({ label: "18px" }))}${cell("Large size", toggle({ cls: "switch-lg", label: "20px" }))}</div></div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
