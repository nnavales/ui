// Foundations/Group — CSS-only horizontal composition with a fixed gap.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const items = ["One", "Two", "Three"].map((label) => `<button class="btn">${label}</button>`).join("");

export default {
 title: "Foundations/Group",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<div class="group">${items}</div>`) };

export const Wrapping = {
 render: () => view(`<div class="group" style="width:calc(var(--u) * 45)">${items}</div>`),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Natural width</span><div class="group">${items}</div></div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Wrapping (calc(var(--u) * 45))</span><div class="group" style="width:calc(var(--u) * 45)">${items}</div></div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Mixed controls</span><div class="group"><input class="input" style="width:calc(var(--u) * 40)" placeholder="Search"><button class="btn btn-action">Go</button></div></div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
