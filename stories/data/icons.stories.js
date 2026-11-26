import { Icons } from "ui-library";
export default {
  title: "Data/Icons",
};

const glyphNames = [
  "checkCircle", "infoCircle", "alertTriangle", "xCircle", "x",
  "chevronLeft", "chevronRight", "expand", "copy", "check",
  "chevronDown", "chevronUp", "resize", "checkSolid", "radioDot",
  "calendar", "search",
];

export const GlyphGrid = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "820px";

    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px";
    glyphNames.forEach((name) => {
      const cell = document.createElement("div");
      cell.style.cssText =
        "display:flex;align-items:center;gap:10px;padding:10px 12px;" +
        "border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)";

      const icon = Icons.create(name);
      const svg = icon.querySelector("svg");
      if (svg) {
        svg.style.width = "18px";
        svg.style.height = "18px";
      }
      const label = document.createElement("span");
      label.textContent = name;
      label.style.cssText = "font-size:12px;color:var(--muted-foreground)";
      cell.append(icon, label);
      grid.appendChild(cell);
    });
    root.appendChild(grid);

    const note = document.createElement("p");
    note.textContent = "hydrate() fills [data-icon] hosts with the same glyphs:";
    note.style.cssText = "margin:20px 0 8px;font-size:12px;color:var(--muted-foreground)";
    root.appendChild(note);

    const hydrated = document.createElement("div");
    hydrated.style.cssText = "display:flex;align-items:center;gap:16px";
    hydrated.innerHTML =
      '<span data-icon="checkCircle"></span>' +
      '<span data-icon="infoCircle"></span>' +
      '<span data-icon="alertTriangle"></span>' +
      '<span data-icon="search"></span>';
    Icons.hydrate(hydrated);
    root.appendChild(hydrated);

    return root;
  },
};
