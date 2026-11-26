// Foundations/Center — CSS-only two-axis centering; .center-screen fills the viewport.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

export default {
  title: "Foundations/Center",
  parameters: { layout: "centered" },
};

export const Default = {
  render: () => view(`<div class="center" style="height:180px;width:320px;border:1px solid var(--border)">Centered</div>`),
};

export const Screen = {
  render: () => view(`<div class="center center-screen"><div>Centered on screen</div></div>`),
};

export const Gallery = {
  render: () =>
    view(
      [
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Fixed height</span><div class="center" style="height:160px;border:1px solid var(--border)"><span class="badge">Centered</span></div></div>`,
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Screen (.center-screen)</span><div class="center center-screen" style="min-height:260px;border:1px solid var(--border)"><span class="badge">Screen center</span></div></div>`,
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
