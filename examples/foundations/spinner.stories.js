import { view } from "../view.js";
// Foundations/Spinner — CSS-only loading ring; color via the text color.


const cell = (label, markup) =>
 `<div class="stack" style="gap:var(--spacing-3);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);min-width:calc(var(--u) * 30)">` +
 `<span class="caption">${label}</span>${markup}</div>`;

const spinner = (cls = "") => `<span class="spinner${cls ?" " + cls : ""}" role="status"></span>`;

export default {
 title: "Foundations/Spinner",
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
 return `<div class="cluster"><strong style="width:calc(var(--u) * 22.5);font-size:var(--text-xs)">${variant.label}</strong>${cells}</div>`;
 })
 .join("");
 return view(`<div class="stack" style="gap:var(--spacing-3)">${matrix}</div>`, "padding:calc(var(--u) * 4)");
 },
};
