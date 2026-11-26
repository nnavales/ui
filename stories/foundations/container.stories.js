// Foundations/Container — CSS-only width constraint, centered with auto margins.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const body = (label) =>
  `<div style="padding:16px;background:var(--surface);border-radius:var(--radius);text-align:center">${label}</div>`;

export default {
  title: "Foundations/Container",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<div class="container">${body("Default container")}</div>`, "width:640px") };

export const CustomWidth = {
  render: () =>
    view(`<div class="container" style="--container-width:320px">${body("320px max width")}</div>`, "width:640px"),
};

export const Gallery = {
  render: () =>
    view(
      [
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Default (--container-width)</span><div class="container">${body("Centered content")}</div></div>`,
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">320px</span><div class="container" style="--container-width:320px">${body("320px content")}</div></div>`,
      ].join(""),
      "display:flex;flex-direction:column;gap:24px;padding:16px;width:100%",
    ),
  parameters: { layout: "fullscreen" },
};
