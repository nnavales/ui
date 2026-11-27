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
 render: () => view(`<div class="center" style="height:calc(var(--u) * 45);width:calc(var(--u) * 80);border:1px solid var(--border)">Centered</div>`),
};

export const Screen = {
 render: () => view(`<div class="center center-screen"><div>Centered on screen</div></div>`),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Fixed height</span><div class="center" style="height:calc(var(--u) * 40);border:1px solid var(--border)"><span class="badge">Centered</span></div></div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Screen (.center-screen)</span><div class="center center-screen" style="min-height:calc(var(--u) * 65);border:1px solid var(--border)"><span class="badge">Screen center</span></div></div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);align-items:flex-start;padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
