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
 root.style.maxWidth = "calc(var(--u) * 205)";

 const grid = document.createElement("div");
 grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(var(--u) * 40),1fr));gap:calc(var(--u) * 2.5)";
 glyphNames.forEach((name) => {
 const cell = document.createElement("div");
 cell.style.cssText =
 "display:flex;align-items:center;gap:calc(var(--u) * 2.5);padding:calc(var(--u) * 2.5) calc(var(--u) * 3);" +
 "border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)";

 const icon = Icons.create(name);
 const svg = icon.querySelector("svg");
 if (svg) {
 svg.style.width = "calc(var(--u) * 4.5)";
 svg.style.height = "calc(var(--u) * 4.5)";
 }
 const label = document.createElement("span");
 label.textContent = name;
 label.style.cssText = "font-size:calc(var(--u) * 3);color:var(--muted-foreground)";
 cell.append(icon, label);
 grid.appendChild(cell);
 });
 root.appendChild(grid);

 const note = document.createElement("p");
 note.textContent = "hydrate() fills [data-icon] hosts with the same glyphs:";
 note.style.cssText = "margin:calc(var(--u) * 5) 0 calc(var(--u) * 2);font-size:calc(var(--u) * 3);color:var(--muted-foreground)";
 root.appendChild(note);

 const hydrated = document.createElement("div");
 hydrated.style.cssText = "display:flex;align-items:center;gap:calc(var(--u) * 4)";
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
