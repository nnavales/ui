// Foundations/Spinner — CSS-only loading ring; color via --spinner-color.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:12px;padding:12px;border:1px solid var(--border);border-radius:var(--radius);align-items:center;min-width:120px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const spinner = (cls = "") => `<span class="spinner${cls ? " " + cls : ""}" role="status"></span>`;

export default {
  title: "Foundations/Spinner",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(spinner()) };

export const Sizes = {
  render: () => view([spinner("spinner-sm"), spinner(), spinner("spinner-lg")].join(""), "display:flex;align-items:center;gap:16px"),
};

export const Colors = {
  render: () =>
    view(
      [spinner("spinner-destructive"), `<span class="spinner spinner-custom" style="--spinner-color:var(--success)"></span>`].join(""),
      "display:flex;align-items:center;gap:16px",
    ),
};

export const Gallery = {
  render: () => {
    const variants = [
      { label: "Default", cls: "" },
      { label: "Destructive", cls: "spinner-destructive" },
      { label: "Custom", cls: "spinner-custom" },
    ];
    const sizes = [
      { label: "Small", cls: "spinner-sm" },
      { label: "Medium", cls: "" },
      { label: "Large", cls: "spinner-lg" },
    ];
    const matrix = variants
      .map((variant) => {
        const cells = sizes
          .map((size) => {
            const merged = { ...variant, ...size };
            const cls = [variant.cls, size.cls].filter(Boolean).join(" ");
            const style = variant.label === "Custom" ? ` style="--spinner-color:var(--warning)"` : "";
            return cell(size.label, `<span class="spinner${cls ? " " + cls : ""}"${style}></span>`);
          })
          .join("");
        return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><strong style="width:90px;font-size:12px">${variant.label}</strong>${cells}</div>`;
      })
      .join("");
    return view(`<div style="display:flex;flex-direction:column;gap:12px">${matrix}</div>`, "padding:16px");
  },
  parameters: { layout: "fullscreen" },
};
