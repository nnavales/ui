// Shared specimen wrapper for examples. `init` lets a story hydrate its own
// markup without repeating the DOM scaffolding in every file.
export const view = (html, style = "", init) => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  init?.(root);
  return root;
};

export const withInit = (init) => (html, style = "") => view(html, style, init);
