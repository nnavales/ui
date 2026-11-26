const collapsible = ({ open = false } = {}) => {
  const root = document.createElement("div");
  root.className = "collapsible";
  if (open) root.setAttribute("data-open", "");
  root.innerHTML = `
    <button class="collapsible-trigger" type="button">Release notes</button>
    <div class="collapsible-content">
      <p><span data-icon="checkSolid"></span>Keyboard navigation for all list controls.</p>
      <p><span data-icon="checkSolid"></span>Consistent light and dark surface tones.</p>
    </div>`;
  return root;
};

const renderCollapsible = (options) => () => {
  const root = collapsible(options);
  window.Icons.hydrate(root);
  window.Collapsible.init(root);
  return root;
};

export default {
  title: "Forms/Collapsible",
};

export const Default = {
  render: renderCollapsible({}),
};

export const Open = {
  render: renderCollapsible({ open: true }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    root.innerHTML = `
      <div><p class="field-title">Collapsed</p><div data-specimen></div></div>
      <div><p class="field-title">Expanded</p><div data-specimen></div></div>`;
    const hosts = root.querySelectorAll("[data-specimen]");
    hosts[0].append(collapsible());
    hosts[1].append(collapsible({ open: true }));
    window.Icons.hydrate(root);
    window.Collapsible.init(root);
    return root;
  },
};
