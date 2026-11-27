import { ScrollArea } from "ui-library";
const paragraphs = Array.from(
 { length: 12 },
 (_, index) =>
 `<p><strong>Item ${index + 1}</strong> — Scrollable content flows inside a keyboard-focusable viewport with a custom thumb.</p>`
).join("");

const scrollArea = ({ horizontal = false, labeled = false } = {}) => {
 const root = document.createElement("div");
 if (horizontal) {
 root.className = "scroll-area";
 root.setAttribute("data-orientation", "horizontal");
 root.style.height = "calc(var(--u) * 30)";
 if (labeled) root.setAttribute("aria-label", "Release timeline");
 root.innerHTML = `<div class="cluster" style="gap:var(--spacing-4);width:calc(var(--u) * 300)">
 ${Array.from(
 { length: 8 },
 (_, index) => `<div class="card" style="min-width:calc(var(--u) * 35);padding:calc(var(--u) * 4)">Card ${index + 1}</div>`
 ).join("")}
 </div>`;
 } else {
 root.className = "scroll-area";
 root.style.height = "calc(var(--u) * 45)";
 root.style.maxWidth = "calc(var(--u) * 90)";
 if (labeled) {
 root.setAttribute("aria-label", "Release notes");
 root.dataset.label = "Release notes";
 }
 root.innerHTML = `<div class="field-content">${paragraphs}</div>`;
 }
 return root;
};

const renderScrollArea = (options) => () => {
 const root = scrollArea(options);
 ScrollArea.init(root);
 return root;
};

export default {
 title: "Forms/ScrollArea",
};

export const Vertical = {
 render: renderScrollArea({}),
};

export const Horizontal = {
 render: renderScrollArea({ horizontal: true }),
};

export const Labeled = {
 render: () => {
 const root = document.createElement("div");
 root.className = "field";
 root.innerHTML = `
 <p class="field-title">Release notes</p>
 <p class="field-description">The viewport announces itself as “Release notes”.</p>
 <div data-specimen></div>`;
 root.querySelector("[data-specimen]").append(scrollArea({ labeled: true }));
 ScrollArea.init(root);
 return root;
 },
};

export const Gallery = {
 render: () => {
 const root = document.createElement("div");
 root.className = "field-group";
 const variants = [
 ["Vertical", {}],
 ["Horizontal", { horizontal: true }],
 ["Labeled", { labeled: true }],
 ];
 root.innerHTML = variants
 .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
 .join("");
 root.querySelectorAll("[data-specimen]").forEach((host, index) => {
 host.append(scrollArea(variants[index][1]));
 });
 ScrollArea.init(root);
 return root;
 },
};
