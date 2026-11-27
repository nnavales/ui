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

export const Default = { render: () => view(`<hr class="separator">`, "width:calc(var(--u) * 80)") };

export const WithLabel = {
 render: () => view(`<hr class="separator">Or continue with`, "width:calc(var(--u) * 80)"),
};

export const Vertical = {
 render: () =>
 view(
 `<div style="display:flex;align-items:center;gap:calc(var(--u) * 3);height:calc(var(--u) * 12)">` +
 `<span>First</span><hr class="separator separator-vertical"><span>Second</span></div>`,
 ),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<div style="width:calc(var(--u) * 65)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Empty</span><hr class="separator"></div>`,
 `<div style="width:calc(var(--u) * 65)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Labeled</span><hr class="separator">Labeled</div>`,
 `<div style="display:flex;align-items:center;gap:calc(var(--u) * 3);height:calc(var(--u) * 12);width:calc(var(--u) * 65)"><span>Before</span><hr class="separator separator-vertical"><span>After</span></div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
