// Foundations/Radio — CSS-only native radio input styled with an appearance reset.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);min-width:150px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const radio = ({ cls = "", attrs = "", label = "Option", name = "radio-story" }) =>
  `<label class="label"><input class="radio${cls ? " " + cls : ""}" type="radio" name="${name}" ${attrs}>${label}</label>`;

export default {
  title: "Foundations/Radio",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(radio({})) };
export const Large = { render: () => view(radio({ cls: "radio-lg" })) };
export const Secondary = { render: () => view(radio({ cls: "radio-secondary" })) };
export const Checked = { render: () => view(radio({ attrs: "checked" })) };
export const Disabled = { render: () => view(radio({ attrs: "disabled" })) };
export const Invalid = { render: () => view(radio({ attrs: 'aria-invalid="true"', label: "Invalid" })) };

export const Group = {
  render: () =>
    view(
      `<fieldset class="field-set"><legend class="field-legend">Plan</legend>` +
        radio({ label: "Starter", attrs: "checked", name: "plan" }) +
        radio({ label: "Pro", name: "plan" }) +
        radio({ label: "Enterprise", attrs: "disabled", name: "plan" }) +
        `</fieldset>`,
    ),
};

export const Gallery = {
  render: () => {
    const tones = [
      { label: "Default", cls: "" },
      { label: "Secondary", cls: "radio-secondary" },
    ];
    const states = [
      { label: "Unchecked", attrs: "" },
      { label: "Checked", attrs: "checked" },
      { label: "Disabled", attrs: "disabled" },
      { label: "Disabled checked", attrs: "disabled checked" },
      { label: "Invalid", attrs: 'aria-invalid="true"' },
      { label: "Invalid checked", attrs: "data-invalid checked" },
    ];
    const matrix = tones
      .map((tone) => {
        const cells = states
          .map((state) => {
            const spec = { ...tone, ...state, label: state.label, name: `gallery-${tone.label}` };
            return cell(state.label, radio(spec));
          })
          .join("");
        return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><strong style="width:80px;font-size:12px">${tone.label}</strong>${cells}</div>`;
      })
      .join("");
    return view(
      `<div style="display:flex;flex-direction:column;gap:12px">${matrix}` +
        `<div style="display:flex;gap:8px">${cell("Default size", radio({ label: "16px", name: "size" }))}${cell("Large size", radio({ cls: "radio-lg", label: "20px", name: "size" }))}</div></div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
