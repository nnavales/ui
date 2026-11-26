// Foundations/Field — CSS-only labels, descriptions, errors and fieldsets.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);width:300px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const field = ({ title = "Email", description = "", error = "", control = `<input class="input" placeholder="you@example.com">`, horizontal = false, disabled = false }) => {
  const attrs = `${horizontal ? ' class="field field-horizontal"' : ' class="field"'}${disabled ? " data-disabled" : ""}`;
  const header = `<div class="field-content"><label class="field-title">${title}</label>${
    description ? `<p class="field-description">${description}</p>` : ""
  }${error ? `<p class="field-error">${error}</p>` : ""}</div>`;
  return `<div${attrs}>${header}${control}</div>`;
};

export default {
  title: "Foundations/Field",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(field({}), "width:320px") };

export const WithDescription = {
  render: () => view(field({ description: "We will never share it with anyone." }), "width:320px"),
};

export const WithError = {
  render: () =>
    view(field({ error: "Enter a valid email address.", control: `<input class="input input-invalid" value="not-an-email">` }), "width:320px"),
};

export const Horizontal = {
  render: () =>
    view(
      field({
        horizontal: true,
        description: "Used for account recovery.",
        control: `<input class="input" type="checkbox" style="width:16px;height:16px">`,
      }),
      "width:420px",
    ),
};

export const FieldSet = {
  render: () =>
    view(
      `<fieldset class="field-set"><legend class="field-legend"><span class="field-legend-label">Notifications</span><span class="badge">3</span></legend>` +
        `<p class="field-description">Choose what you want to hear about.</p>` +
        `<label class="label"><input class="checkbox" type="checkbox" checked> Product updates</label>` +
        `<label class="label"><input class="checkbox" type="checkbox"> Security alerts</label></fieldset>`,
      "width:360px",
    ),
};

export const Disabled = {
  render: () =>
    view(
      field({
        disabled: true,
        description: "This setting is managed by your organization.",
        control: `<input class="input" value="Locked" disabled>`,
      }),
      "width:320px",
    ),
};

export const Gallery = {
  render: () => {
    const variants = [
      { label: "Default", opts: {} },
      { label: "Description", opts: { description: "Helper text goes here." } },
      { label: "Error", opts: { error: "This field is required.", control: `<input class="input input-invalid" placeholder="Required">` } },
      { label: "Horizontal", opts: { horizontal: true } },
      { label: "Disabled", opts: { disabled: true, description: "Managed externally.", control: `<input class="input" disabled value="Locked">` } },
    ];
    return view(
      `<div style="display:flex;flex-wrap:wrap;gap:16px">${variants
        .map((variant) => cell(variant.label, field(variant.opts)))
        .join("")}` +
        cell(
          "Field set / legend",
          `<fieldset class="field-set"><legend class="field-legend"><span class="field-legend-label">Options</span><span class="badge">2</span></legend><label class="label"><input class="checkbox" type="checkbox" checked> One</label><label class="label"><input class="checkbox" type="checkbox"> Two</label></fieldset>`,
        ) +
        `</div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
