// Foundations/Stack — CSS-only vertical composition; the container owns spacing.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const rows = (count) =>
 Array.from({ length: count }, (_, index) => `<div style="padding:calc(var(--u) * 3);background:var(--surface);border-radius:var(--radius)">Row ${index + 1}</div>`).join("");

export default {
 title: "Foundations/Stack",
 parameters: { layout: "centered" },
};

export const Default = {
 render: () => view(`<div class="stack" style="width:calc(var(--u) * 80)">${rows(3)}</div>`),
};

export const WithCustomGap = {
 render: () => view(`<div class="stack" style="width:calc(var(--u) * 80);gap:var(--spacing-6)">${rows(3)}</div>`),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Default gap</span><div class="stack" style="width:calc(var(--u) * 60)">${rows(2)}</div></div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Large gap</span><div class="stack" style="width:calc(var(--u) * 60);gap:var(--spacing-8)">${rows(2)}</div></div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
