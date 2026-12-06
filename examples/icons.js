// Plain SVG icon for stories (no dependency on library internals).
const demo =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<rect x="4" y="4" width="16" height="16" rx="3"></rect><path d="M9 9h6v6H9z"></path>' +
  "</svg>";

const glyphs = {
  demo,
  sidebarCollapse:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path>' +
    "</svg>",
};

export const icon = (name, className = "") => {
  const host = document.createElement("span");
  if (className) host.className = className;
  host.setAttribute("aria-hidden", "true");
  host.innerHTML = glyphs[name] ?? glyphs.demo;
  return host;
};

export const hydrateIcons = (root = document) => {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    const markup = glyphs[el.getAttribute("data-icon")] ?? glyphs.demo;
    if (markup && !el.firstElementChild) el.innerHTML = markup;
  });
};

export const glyph = (name) => glyphs[name] ?? glyphs.demo;
