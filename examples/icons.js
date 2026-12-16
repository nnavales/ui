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
  search:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>',
  alertTriangle:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>',
  checkCircle:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>',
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
