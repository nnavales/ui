// Foundations/Spinner — CSS-only loading ring; color via the text color.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 3);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);align-items:center;min-width:calc(var(--u) * 30)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const spinner = (cls = "") => `<span class="spinner${cls ?" " + cls : ""}" role="status"></span>`;

export default {
 title: "Foundations/Spinner",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(spinner()) };

export const Colors = {
 render: () =>
 view(
 [spinner("spinner-destructive"), `<span class="spinner spinner-custom" style="color:var(--success)"></span>`].join(""),
 "display:flex;align-items:center;gap:calc(var(--u) * 4)",
 ),
};

export const Gallery = {
 render: () => {
 const variants = [
 { label: "Default",  },
 { label: "Destructive", cls: "spinner-destructive" },
 { label: "Custom", cls: "spinner-custom" },
 ];
 const sizes = [
 { label: "Small",  },
 { label: "Medium",  },
 { label: "Large",  },
 ];
 const matrix = variants
 .map((variant) => {
 const cells = sizes
 .map((size) => {
 const merged = { ...variant, ...size };
 const cls = [variant.cls, size.cls].filter(Boolean).join(" ");
 const style = variant.label === "Custom" ? ` style="color:var(--warning)"` : "";
 return cell(size.label, `<span class="spinner${cls ?" " + cls : ""}"${style}></span>`);
 })
 .join("");
 return `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2);align-items:center"><strong style="width:calc(var(--u) * 22.5);font-size:calc(var(--u) * 3)">${variant.label}</strong>${cells}</div>`;
 })
 .join("");
 return view(`<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 3)">${matrix}</div>`, "padding:calc(var(--u) * 4)");
 },
 parameters: { layout: "fullscreen" },
};
