// Foundations/Separator — CSS-only hr.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

export default {
  title: "Foundations/Separator",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<hr class="separator">`, "width:320px") };

export const WithLabel = {
  render: () => view(`<hr class="separator">Or continue with`, "width:320px"),
};

export const Vertical = {
  render: () =>
    view(
      `<div style="display:flex;align-items:center;gap:12px;height:48px">` +
        `<span>First</span><hr class="separator separator-vertical"><span>Second</span></div>`,
    ),
};

export const Gallery = {
  render: () =>
    view(
      [
        `<div style="width:260px"><span style="font-size:11px;color:var(--muted-foreground)">Empty</span><hr class="separator"></div>`,
        `<div style="width:260px"><span style="font-size:11px;color:var(--muted-foreground)">Labeled</span><hr class="separator">Labeled</div>`,
        `<div style="display:flex;align-items:center;gap:12px;height:48px;width:260px"><span>Before</span><hr class="separator separator-vertical"><span>After</span></div>`,
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:24px;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
