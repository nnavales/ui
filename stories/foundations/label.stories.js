// Foundations/Label — CSS-only. Required marker and disabled states are
// authored with .label-required and a following/preceding :disabled control.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);min-width:180px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

export default {
  title: "Foundations/Label",
  parameters: { layout: "centered" },
};

export const Default = {
  render: () => view(`<label class="label" for="label-default">Email</label><input class="input" id="label-default" placeholder="you@example.com">`, "display:flex;align-items:center;gap:8px"),
};

export const Required = {
  render: () => view(`<label class="label label-required" for="label-required">Email</label><input class="input" id="label-required" required>`),
};

export const Disabled = {
  render: () =>
    view(
      `<div class="field"><label class="label" for="label-disabled">Email</label><input class="input" id="label-disabled" disabled value="Locked"></div>`,
    ),
};

export const Gallery = {
  render: () =>
    view(
      [
        cell("Default", `<label class="label">Label</label>`),
        cell("Required", `<label class="label label-required">Required</label>`),
        cell("With control", `<label class="label"><input class="checkbox" type="checkbox" checked> Accept</label>`),
        cell("Disabled (label after)", `<input class="input" id="label-after" disabled value="Locked" style="width:120px"><label class="label" for="label-after">Disabled</label>`),
        cell("Disabled (label before)", `<label class="label" for="label-before">Disabled</label><input class="input" id="label-before" disabled value="Locked" style="width:120px">`),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:16px;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
