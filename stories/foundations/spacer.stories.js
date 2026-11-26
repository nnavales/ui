// Foundations/Spacer — CSS-only flexible empty space in flex layouts.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--border);border-radius:var(--radius);width:260px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const pair = (cls = "") =>
  `<div class="group" style="width:100%"><button class="btn btn-sm">Start</button><span class="spacer${cls ? " " + cls : ""}"></span><button class="btn btn-sm">End</button></div>`;

export default {
  title: "Foundations/Spacer",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(pair(), "width:360px") };
export const Small = { render: () => view(pair("spacer-sm"), "width:360px") };
export const Large = { render: () => view(pair("spacer-lg"), "width:360px") };

export const Gallery = {
  render: () =>
    view(
      [cell("Default (flex: 1 1 auto)", pair()), cell("Small (spacer-sm)", pair("spacer-sm")), cell("Large (spacer-lg)", pair("spacer-lg"))].join(""),
      "display:flex;flex-wrap:wrap;gap:16px;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
