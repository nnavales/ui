// Foundations/Group — CSS-only horizontal composition with a fixed gap.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const items = ["One", "Two", "Three"].map((label) => `<button class="btn btn-sm">${label}</button>`).join("");

export default {
  title: "Foundations/Group",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<div class="group">${items}</div>`) };

export const Wrapping = {
  render: () => view(`<div class="group" style="width:180px">${items}</div>`),
};

export const Gallery = {
  render: () =>
    view(
      [
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Natural width</span><div class="group">${items}</div></div>`,
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Wrapping (180px)</span><div class="group" style="width:180px">${items}</div></div>`,
        `<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:11px;color:var(--muted-foreground)">Mixed controls</span><div class="group"><input class="input" style="width:160px" placeholder="Search"><button class="btn btn-action">Go</button></div></div>`,
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:24px;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
