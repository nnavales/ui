import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const kebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

const slugOf = (str) =>
  String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const SVELTE_CSS_ONLY = new Set(["Spacer"]);

const REACT_CSS_ONLY = new Set(["Spacer"]);

const LAYOUT_CHILD_COMPONENTS = new Set(["Stack", "Center", "Grid", "Cluster", "Container"]);

// Signature props required for valid rendering across React & Svelte.
const SIGNATURE_PROPS = {
  Slider: { defaultValue: 35, "aria-label": "Volume" },
  Switch: { "aria-label": "Wi-Fi" },
  Input: { placeholder: "you@example.com", "aria-label": "Email" },
  Textarea: { placeholder: "Write a message...", "aria-label": "Message" },
  Chart: {
    config: {
      preset: "line",
      data: {
        labels: ["Jan", "Feb", "Mar"],
        series: [{ name: "Sales", data: [40, 65, 50] }],
      },
    },
  },
  Select: {
    items: [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ],
    placeholder: "Select a fruit",
  },
  Tabs: {
    items: [
      { value: "alpha", label: "Alpha", content: "First panel" },
      { value: "beta", label: "Beta", content: "Second panel" },
    ],
  },
  Accordion: {
    items: [
      { value: "one", trigger: "Section one", content: "Content one" },
      { value: "two", trigger: "Section two", content: "Content two" },
    ],
  },
  ToggleGroup: {
    items: [
      { value: "left", label: "Left" },
      { value: "center", label: "Center" },
      { value: "right", label: "Right" },
    ],
    defaultValue: "left",
  },
  Breadcrumb: {
    items: [
      { label: "Home", href: "#" },
      { label: "Library", href: "#" },
      { label: "Component" },
    ],
  },
  CodeBlock: {
    code: 'import { Button } from "@nnavales/ui";\n\nButton.init(document);',
    language: "js",
  },
  Mermaid: {
    source: "graph LR\n  A[Start] --> B[End]",
  },
  Toc: {
    items: [
      { id: "overview", label: "Overview" },
      { id: "examples", label: "Examples" },
      { id: "api", label: "API" },
    ],
  },
  Avatar: { fallback: "NN", alt: "Nahuel Navales" },
  Badge: {},
  Button: {},
  Callout: { title: "Heads up" },
  Empty: { title: "No results", description: "Try adjusting your search." },
  MetricCard: { label: "Revenue", value: "$12,400" },
  Attachment: { name: "report.pdf", meta: "240 KB" },
  Progress: { value: 60 },
  DatePicker: { label: "Date", placeholder: "Select a date" },
  Dialog: { title: "Dialog title" },
  Modal: { title: "Modal title" },
  Sheet: { title: "Sheet title" },
  Field: { label: "Email" },
};

const CHILDREN_DEFAULTS = {
  Button: "Save changes",
  Badge: "Badge",
  Label: "Email",
  Kbd: "⌘K",
  CodeInline: "npm install @nnavales/ui",
  Callout: "Notice content.",
  Card: "Card body content.",
  Item: "Item description.",
  Container: "Container content",
  Center: "Centered content",
  Cluster: "Cluster items",
  Grid: "Grid items",
  Stack: "Stack items",
  ScrollArea: "Scrollable content area.",
  Dialog: "Dialog content.",
  Modal: "Modal content.",
  Sheet: "Sheet content.",
  AmbientBackground: "Ambient background hero",
};

const placeholderFor = (prop) => {
  if (prop.type.includes("=>")) return undefined;
  if (prop.type.includes("[]") || prop.type.includes("Array<")) return prop.optional ? undefined : [];
  if (/boolean/.test(prop.type)) return prop.optional ? undefined : true;
  if (/number/.test(prop.type)) return prop.optional ? undefined : 0;
  if (prop.type.includes("string")) {
    if (prop.optional) return undefined;
    if (prop.name === "placeholder") return "Placeholder";
    if (prop.name === "label") return "Label";
    if (prop.name === "title") return "Title";
    if (prop.name === "value") return "value";
    return "Content";
  }
  return undefined;
};

const specPropsFor = (componentName, frameworkEntry) => {
  const props = {};
  for (const prop of frameworkEntry?.props ?? []) {
    if (prop.name === "className" || prop.name === "class" || prop.name === "controller") continue;
    const value = SIGNATURE_PROPS[componentName]?.[prop.name] ?? placeholderFor(prop);
    if (value !== undefined) props[prop.name] = value;
  }
  for (const [k, v] of Object.entries(SIGNATURE_PROPS[componentName] ?? {})) {
    if (props[k] === undefined) props[k] = v;
  }
  return props;
};

const jsxAttr = (key, value) => {
  if (value === true) return ` ${key}`;
  if (typeof value === "string") return ` ${key}="${escapeHtml(value)}"`;
  return ` ${key}={${JSON.stringify(value)}}`;
};

const svelteAttr = (key, value) => {
  if (value === true) return ` ${key}`;
  if (typeof value === "string") return ` ${key}="${escapeHtml(value)}"`;
  return ` ${key}={${JSON.stringify(value)}}`;
};

const buildVanillaCase = (name, primaryClass, classModifier, propOverrides) => {
  const cls = [primaryClass, classModifier].filter(Boolean).join(" ");
  const variant = propOverrides.variant ? ` ${primaryClass}-${propOverrides.variant}` : "";
  const size = propOverrides.size && propOverrides.size !== "md" ? ` ${primaryClass}-${propOverrides.size}` : "";
  const tone = propOverrides.tone ? ` ${primaryClass}-${propOverrides.tone}` : "";
  const modeAttr = propOverrides.mode ? ` data-mode="${escapeHtml(propOverrides.mode)}"` : "";
  const orientAttr = propOverrides.orientation ? ` aria-orientation="${escapeHtml(propOverrides.orientation)}"` : "";
  const sideAttr = propOverrides.side ? ` data-side="${escapeHtml(propOverrides.side)}"` : "";
  const alignAttr = propOverrides.align ? ` data-align="${escapeHtml(propOverrides.align)}"` : "";
  const fullCls = [cls + variant + size + tone].join(" ").trim();

  const wrap = (html, init = false) => ({
    html,
    code: init ? `${html}\n\n<script>\n  import { ${name} } from "@nnavales/ui";\n  ${name}.init(document);\n</script>` : html,
  });

  switch (name) {
    case "Button":
      return wrap(`<button type="button" class="${fullCls}">Save changes</button>`);
    case "Badge":
      return wrap(`<span class="${fullCls}">Badge</span>`);
    case "Label":
      return wrap(`<label class="${fullCls}">Email</label>`);
    case "Kbd":
      return wrap(`<kbd class="${fullCls}">⌘K</kbd>`);
    case "CodeInline":
      return wrap(`<code class="${fullCls}">npm install @nnavales/ui</code>`);
    case "Separator":
      return wrap(`<hr class="${fullCls}"${classModifier === "separator-vertical" ? ' style="min-block-size: calc(var(--u) * 6)"' : ""}>`);
    case "Skeleton":
      return wrap(`<div class="${fullCls}" aria-hidden="true"></div>`);
    case "Spinner":
      return wrap(`<span class="${fullCls}" role="status" aria-label="Loading"></span>`);
    case "Input":
      return wrap(`<input class="${fullCls}" type="text" placeholder="you@example.com" aria-label="Email">`);
    case "Textarea":
      return wrap(`<textarea class="${fullCls}" placeholder="Write a message..." aria-label="Message"></textarea>`);
    case "Checkbox":
      return wrap(`<label class="label"><input type="checkbox" class="${fullCls}"> Accept terms</label>`);
    case "Radio":
      return wrap(`<label class="label"><input type="radio" class="${fullCls}" name="radio-demo"> Option A</label>`);
    case "Switch":
      return wrap(`<label class="label"><input type="checkbox" class="${fullCls}" role="switch" aria-label="Wi-Fi"> Wi-Fi</label>`);
    case "Slider":
      return wrap(`<div class="${fullCls}" data-min="0" data-max="100" data-value="35" aria-label="Volume"></div>`, true);
    case "Progress":
      return wrap(`<progress class="${fullCls}" value="60" max="100">60%</progress>`);
    case "Spacer":
      return wrap(`<div class="cluster"><span>Left</span><div class="${fullCls}"></div><span>Right</span></div>`);
    case "Stack":
    case "Grid":
    case "Cluster":
    case "Container": {
      const styleParts = [];
      if (propOverrides.gap !== undefined) {
        styleParts.push(`gap: var(--spacing-${propOverrides.gap})`);
        if (name === "Grid") styleParts.push(`--grid-gap: var(--spacing-${propOverrides.gap})`);
      }
      if (name === "Grid" && propOverrides.minColumnWidth !== undefined) styleParts.push(`--grid-min-column-width: ${propOverrides.minColumnWidth}`);
      if (name === "Grid" && propOverrides.maxColumns !== undefined) styleParts.push(`--grid-max-columns: ${propOverrides.maxColumns}`);
      const styleAttr = styleParts.length ? ` style="${styleParts.join("; ")}"` : "";
      return wrap(`<div class="${fullCls}"${styleAttr}><span class="badge">One</span><span class="badge">Two</span></div>`);
    }
    case "Center": {
      const minH = classModifier === "center-screen" ? "min-height:calc(var(--u) * 28);" : "min-height:calc(var(--u) * 20);";
      return wrap(`<div class="${fullCls}" style="${minH} border:1px dashed var(--border); border-radius:var(--radius);"><span class="badge">Centered</span></div>`);
    }
    case "Callout":
      return wrap(`<div class="${fullCls}" role="note"><p class="callout-title">Heads up</p><p>Notice content.</p></div>`);
    case "Empty": {
      const iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>';
      const icon = propOverrides.icon ? `<span class="empty-icon"><span>${iconSvg}</span></span>` : "";
      return wrap(`<div class="${fullCls}">${icon}<p class="empty-title">No results</p><p class="empty-description">Try another query.</p></div>`);
    }
    case "Avatar":
      return wrap(`<span class="${fullCls}"><span class="avatar-fallback">NN</span></span>`);
    case "MetricCard":
      return wrap(`<div class="${fullCls}"><span class="metric-card-label">Revenue</span><span class="metric-card-value">$12,400</span><span class="metric-card-meta">+12% from last month</span></div>`);
    case "Attachment":
      return wrap(`<div class="${fullCls}"><span class="attachment-icon" aria-hidden="true"></span><div class="attachment-body"><span class="attachment-name">report.pdf</span><span class="attachment-meta">240 KB</span></div></div>`);
    case "Card":
      return wrap(`<div class="${fullCls}"><div class="card-header"><h4 class="card-title">Card title</h4><p class="card-description">Short description.</p></div><div class="card-body"><p>Card content.</p></div></div>`);
    case "Item":
      return wrap(`<div class="${fullCls}"><div class="item-content"><p class="item-title">Item title</p><p class="item-description">Item description.</p></div></div>`);
    case "Field":
      return wrap(`<div class="${fullCls}"><label class="field-title" for="field-demo">Email</label><p class="field-description">We will never share your email.</p><input id="field-demo" class="input" type="email" placeholder="you@example.com"></div>`);
    case "ScrollArea": {
      const horizontal = propOverrides.orientation === "horizontal" || classModifier?.includes("horizontal");
      if (horizontal) {
        return wrap(`<div class="${fullCls}" aria-orientation="horizontal" style="max-width:calc(var(--u) * 72);"><div class="cluster" style="flex-wrap:nowrap; width:max-content;"><span class="badge">One</span><span class="badge">Two</span><span class="badge">Three</span><span class="badge">Four</span><span class="badge">Five</span><span class="badge">Six</span><span class="badge">Seven</span><span class="badge">Eight</span></div></div>`);
      }
      return wrap(`<div class="${fullCls}" style="max-height:calc(var(--u) * 24);"><div class="stack"><p>Line 1</p><p>Line 2</p><p>Line 3</p><p>Line 4</p><p>Line 5</p><p>Line 6</p><p>Line 7</p><p>Line 8</p></div></div>`);
    }
    case "Breadcrumb":
      return wrap(`<nav class="${fullCls}" aria-label="Breadcrumb"><ol class="breadcrumb-list"><li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Home</a></li><li class="breadcrumb-item"><span class="breadcrumb-separator" aria-hidden="true">/</span></li><li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Library</a></li><li class="breadcrumb-item"><span class="breadcrumb-separator" aria-hidden="true">/</span></li><li class="breadcrumb-item"><span class="breadcrumb-page" aria-current="page">Component</span></li></ol></nav>`);
    case "Pagination":
      return wrap(`<nav class="${fullCls}" aria-label="Pagination"><ul class="pagination-content"><li class="pagination-item"><button type="button" class="pagination-previous" aria-label="Previous page">Prev</button></li><li class="pagination-item"><a class="pagination-link" href="#">1</a></li><li class="pagination-item"><a class="pagination-link is-active" href="#" aria-current="page">2</a></li><li class="pagination-item"><a class="pagination-link" href="#">3</a></li><li class="pagination-item"><button type="button" class="pagination-next" aria-label="Next page">Next</button></li></ul></nav>`, true);
    case "Table":
      return wrap(`<div class="table-scroll"><table class="${fullCls}"><thead class="table-header"><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th></tr></thead><tbody><tr class="table-row"><td class="table-cell">Ada</td><td class="table-cell">Engineer</td></tr><tr class="table-row"><td class="table-cell">Linus</td><td class="table-cell">Maintainer</td></tr></tbody></table></div>`);
    case "DataTable":
      return wrap(`<div class="${fullCls}" data-page-size="5"><div class="data-table-toolbar"><span class="caption">2 rows</span></div><div class="data-table-scroll"><table class="table"><thead class="table-header"><tr class="table-row"><th class="table-head" data-sort-key="name"><button type="button" class="data-table-sort-button" data-sort="none">Name</button></th><th class="table-head" data-sort-key="role"><button type="button" class="data-table-sort-button" data-sort="none">Role</button></th></tr></thead><tbody class="data-table-body"><tr class="table-row"><td class="table-cell" data-key="name">Ada</td><td class="table-cell" data-key="role">Engineer</td></tr><tr class="table-row"><td class="table-cell" data-key="name">Linus</td><td class="table-cell" data-key="role">Maintainer</td></tr></tbody></table></div></div>`, true);
    case "NativeSelect":
      return wrap(`<div class="native-select-wrapper"><select class="${fullCls}" aria-label="Fruit"><option value="apple">Apple</option><option value="banana">Banana</option><option value="cherry">Cherry</option></select></div>`);
    case "Select":
      return wrap(`<div class="${fullCls}"><button type="button" class="select-trigger" aria-haspopup="listbox" aria-expanded="false"><span class="select-value" data-placeholder="">Select a fruit</span><span class="select-chevron" aria-hidden="true"></span></button><div class="select-content" role="listbox"><div class="select-item" role="option" data-value="apple">Apple</div><div class="select-item" role="option" data-value="banana">Banana</div><div class="select-item" role="option" data-value="cherry">Cherry</div></div></div>`, true);
    case "Combobox":
      return wrap(`<div class="${fullCls}"><div class="combobox-control"><input class="combobox-input" placeholder="Search fruit..." aria-label="Fruit" role="combobox" aria-expanded="false"><button type="button" class="combobox-trigger" aria-label="Toggle"></button></div><div class="combobox-content" role="listbox"><div class="combobox-item" role="option" data-value="apple">Apple</div><div class="combobox-item" role="option" data-value="banana">Banana</div><div class="combobox-item" role="option" data-value="cherry">Cherry</div></div></div>`, true);
    case "ToggleGroup":
      return wrap(`<div class="${fullCls}" role="group"${orientAttr}><button type="button" class="toggle-group-item" data-value="left" aria-pressed="true">Left</button><button type="button" class="toggle-group-item" data-value="center" aria-pressed="false">Center</button><button type="button" class="toggle-group-item" data-value="right" aria-pressed="false">Right</button></div>`, true);
    case "Accordion":
      return wrap(`<div class="${fullCls}"><div class="accordion-item"><button type="button" class="accordion-trigger" aria-expanded="false">Section one</button><div class="accordion-content" hidden>Content one</div></div><div class="accordion-item"><button type="button" class="accordion-trigger" aria-expanded="false">Section two</button><div class="accordion-content" hidden>Content two</div></div></div>`, true);
    case "Tabs":
      return wrap(`<div class="${fullCls}"><div class="tabs-list" role="tablist"><button type="button" class="tabs-trigger" role="tab" data-value="alpha" aria-selected="true">Alpha</button><button type="button" class="tabs-trigger" role="tab" data-value="beta" aria-selected="false">Beta</button></div><div class="tabs-content" data-value="alpha">First panel</div><div class="tabs-content" data-value="beta" hidden>Second panel</div></div>`, true);
    case "Calendar":
      return wrap(`<div class="${fullCls}"${modeAttr}></div>`, true);
    case "DatePicker":
      return wrap(`<div class="${fullCls}"${modeAttr}><button type="button" class="date-picker-trigger"><span class="date-picker-value">Select a date</span><span class="date-picker-chevron" aria-hidden="true"></span></button><div class="date-picker-content" hidden></div></div>`, true);
    case "Toast": {
      const type = propOverrides.type ? `, type: "${propOverrides.type}"` : "";
      return {
        html: `<button type="button" class="btn" data-toast-type="${escapeHtml(propOverrides.type ?? "default")}">Show toast</button>`,
        code: `<button type="button" class="btn" id="toast-btn">Show toast</button>\n\n<script>\n  import { Toast } from "@nnavales/ui";\n  document.getElementById("toast-btn")?.addEventListener("click", () => {\n    Toast.show({ title: "Saved"${type} });\n  });\n</script>`,
      };
    }
    case "Dialog": {
      const id = `demo-dialog-${slugOf(classModifier || propOverrides.variant || propOverrides.size || 'base')}`;
      return wrap(`<button type="button" class="btn modal-open" data-modal-target="${id}">Open dialog</button><div class="dialog modal ${classModifier ? classModifier : ''}" id="${id}" role="dialog" aria-modal="true" aria-label="Dialog"><div class="dialog-header"><h2 class="dialog-title">Dialog title</h2><p class="dialog-description detail">Dialog description.</p></div><div class="dialog-content">Dialog content.</div><div class="dialog-footer"><button type="button" class="btn modal-close">Cancel</button><button type="button" class="btn btn-action modal-close">Confirm</button></div></div>`, true);
    }
    case "Modal": {
      const id = `demo-modal-${slugOf(classModifier || propOverrides.variant || propOverrides.size || 'base')}`;
      return wrap(`<button type="button" class="btn modal-open" data-modal-target="${id}">Open modal</button><div class="${fullCls}" id="${id}" role="dialog" aria-modal="true" aria-label="Modal"><div style="padding:var(--spacing-4);background:var(--surface);border-radius:var(--radius);box-shadow:var(--edge),var(--shadow);width:min(calc(var(--u) * 100), calc(100vw - var(--spacing-8)));margin:auto;position:fixed;inset:0;height:max-content;max-block-size:calc(100dvh - var(--spacing-8));overflow:auto;z-index:var(--z-dialog)"><div class="stack" style="gap:var(--spacing-3)"><p class="detail">Modal content</p><p class="body">Modal body.</p><div class="cluster"><button type="button" class="btn modal-close">Close</button></div></div></div></div>`, true);
    }
    case "Sheet": {
      const side = propOverrides.side || (classModifier?.includes('left') ? 'left' : classModifier?.includes('top') ? 'top' : classModifier?.includes('bottom') ? 'bottom' : 'right');
      const id = `demo-sheet-${slugOf(classModifier || side || 'base')}`;
      const sideClass = classModifier?.match(/sheet-(left|right|top|bottom)/) ? '' : ` sheet-${side}`;
      return wrap(`<button type="button" class="btn modal-open" data-modal-target="${id}">Open sheet</button><aside class="sheet${sideClass} ${classModifier ? classModifier : ''} modal" id="${id}" role="dialog" aria-modal="true" aria-label="Sheet"><div class="sheet-header"><h2 class="sheet-title">Sheet title</h2><p class="sheet-description detail">A short description.</p></div><div class="sheet-content">Sheet content.</div><div class="sheet-footer"><button type="button" class="btn modal-close">Close</button></div></aside>`, true);
    }
    case "Popover":
      return wrap(`<div class="${fullCls}"${sideAttr}${alignAttr}><button type="button" class="btn popover-trigger">Open popover</button><div class="popover-content" hidden>Popover content</div></div>`, true);
    case "Tooltip":
      return wrap(`<div class="${fullCls}"${sideAttr}${alignAttr}><button type="button" class="btn tooltip-trigger">Hover me</button><div class="tooltip-content" role="tooltip">Tooltip content</div></div>`, true);
    case "HoverCard":
      return wrap(`<div class="${fullCls}"${sideAttr}${alignAttr}><a href="#" class="link hovercard-trigger">Hover card trigger</a><div class="hovercard-content" hidden>Hover card content</div></div>`, true);
    case "DropdownMenu":
      return wrap(`<div class="${fullCls}"${alignAttr}><button type="button" class="btn dropdown-menu-trigger">Open menu</button><div class="dropdown-menu-content" hidden><button type="button" class="dropdown-menu-item" data-value="profile">Profile</button><button type="button" class="dropdown-menu-item" data-value="settings">Settings</button></div></div>`, true);
    case "ContextMenu":
      return wrap(`<div class="${fullCls}"><div class="context-menu-trigger" style="padding:var(--spacing-4); border:1px dashed var(--border); border-radius:var(--radius);">Right click here</div><div class="context-menu-content" hidden><button type="button" class="context-menu-item" data-value="copy">Copy</button><button type="button" class="context-menu-item" data-value="paste">Paste</button></div></div>`, true);
    case "Command":
      return wrap(`<div class="${fullCls}"><div class="command-header"><input class="command-input" placeholder="Search..." aria-label="Command"></div><div class="command-list"><div class="command-item" data-value="calendar">Calendar</div><div class="command-item" data-value="settings">Settings</div></div></div>`, true);
    case "Sidebar":
      return wrap(`<aside class="${fullCls}" style="min-height:calc(var(--u) * 40);"><nav class="sidebar-nav"><div class="sidebar-group"><a class="sidebar-link active" href="#">Dashboard</a><a class="sidebar-link" href="#">Settings</a></div></nav></aside>`, true);
    case "NavigationMenu":
      return wrap(`<nav class="${fullCls}"><ul class="navigation-menu-list"><li class="navigation-menu-item"><button type="button" class="navigation-menu-trigger">Getting started</button><div class="navigation-menu-content" hidden><a class="navigation-menu-link" href="#">Introduction</a></div></li><li class="navigation-menu-item"><a class="navigation-menu-link" href="#">Docs</a></li></ul></nav>`, true);
    case "Chart":
      return wrap(`<div class="${fullCls}" data-chart-preset="line" style="min-height:260px;"></div>`, true);
    case "Carousel":
      return wrap(`<div class="${fullCls}"><div class="carousel-viewport"><div class="carousel-track"><div class="carousel-item">Slide 1</div><div class="carousel-item">Slide 2</div><div class="carousel-item">Slide 3</div></div></div><div class="carousel-controls"><button type="button" class="carousel-prev btn btn-ghost btn-icon" aria-label="Previous">‹</button><button type="button" class="carousel-next btn btn-ghost btn-icon" aria-label="Next">›</button></div></div>`, true);
    case "Resizable":
      return wrap(`<div class="${fullCls}"${orientAttr} style="min-height:calc(var(--u) * 24);"><div class="resizable-panel" data-default-size="50"><div style="padding:var(--spacing-3)">Panel A</div></div><div class="resizable-handle resizable-handle-visible"></div><div class="resizable-panel" data-default-size="50"><div style="padding:var(--spacing-3)">Panel B</div></div></div>`, true);
    case "AmbientBackground":
      return wrap(`<div class="${fullCls}" style="min-height:calc(var(--u) * 40);"><div class="hero-content"><p class="heading-3">Ambient Background</p><p class="caption">Subtle motion backdrop.</p></div></div>`, true);
    case "Mermaid":
      return wrap(`<div class="${fullCls}"><pre class="mermaid-source">graph LR\n  A[Start] --> B[End]</pre></div>`, true);
    case "CodeBlock":
      return wrap(`<div class="${fullCls}"><pre class="code-block-content"><code class="language-js">const x = 1;</code></pre></div>`, true);
    case "Toc":
      return wrap(`<nav class="${fullCls}" aria-label="On this page"><p class="toc-title">On this page</p><ul class="toc-list"><li class="toc-item"><a class="toc-link" href="#overview">Overview</a></li><li class="toc-item"><a class="toc-link" href="#examples">Examples</a></li></ul></nav>`, true);
    case "Header":
      return wrap(`<header class="${fullCls}">
  <div class="header-inner">
    <div class="header-start">
      <a class="header-logo" href="#" aria-label="Home"><span class="header-logo-mark"></span></a>
    </div>
    <div class="header-center">
      <nav class="header-nav" aria-label="Primary">
        <a class="header-link" href="#">Products</a>
        <a class="header-link" href="#">Solutions</a>
        <a class="header-link" href="#">Pricing</a>
      </nav>
      <span class="header-separator" aria-hidden="true"></span>
      <nav class="header-nav" aria-label="Secondary">
        <a class="header-link header-link-external" href="#">GitHub <svg class="header-link-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg></a>
        <a class="header-link header-link-external" href="#">Contact <svg class="header-link-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg></a>
      </nav>
    </div>
    <div class="header-end">
      <button class="header-icon-btn" type="button" aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>
</header>`, true);
    default:
      return wrap(`<div class="${fullCls}">${escapeHtml(name)}</div>`);
  }
};
const buildReactCode = (name, props, children, classModifier) => {
  if (REACT_CSS_ONLY.has(name)) {
    const cls = [name === "Spacer" ? "spacer" : kebab(name), classModifier].filter(Boolean).join(" ");
    return `<div className="cluster">\n  <span>Left</span>\n  <div className="${cls}" />\n  <span>Right</span>\n</div>`;
  }
  if (name === "Center") {
    const attrs = Object.entries(props)
      .filter(([k]) => k !== "style")
      .map(([k, v]) => jsxAttr(k, v))
      .join("");
    return `import { ${name}, Badge } from "@nnavales/ui/react";\n\n<${name}${attrs}>\n  <Badge>Centered</Badge>\n</${name}>`;
  }
  if (LAYOUT_CHILD_COMPONENTS.has(name)) {
    const attrs = Object.entries(props)
      .map(([k, v]) => jsxAttr(k, v))
      .join("");
    return `import { ${name}, Badge } from "@nnavales/ui/react";\n\n<${name}${attrs}>\n  <Badge>One</Badge>\n  <Badge>Two</Badge>\n</${name}>`;
  }
  if (name === "Resizable") {
    const attrs = Object.entries(props)
      .map(([k, v]) => jsxAttr(k, v))
      .join("");
    return `import { ResizableGroup, ResizablePanel, ResizableHandle } from "@nnavales/ui/react";\n\n<ResizableGroup${attrs}>\n  <ResizablePanel defaultSize={50}>Panel A</ResizablePanel>\n  <ResizableHandle />\n  <ResizablePanel defaultSize={50}>Panel B</ResizablePanel>\n</ResizableGroup>`;
  }
  if (name === "Toast") {
    const typeArg = props.type ? `, type: ${JSON.stringify(props.type)}` : "";
    return `import { Button, Toast } from "@nnavales/ui/react";\n\n<Button onClick={() => Toast.show({ title: "Saved"${typeArg} })}>Show toast</Button>`;
  }
  if (name === "Header") {
    return `import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/react";

<Header
  start={<HeaderLogo href="/" aria-label="Home" />}
  end={
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </HeaderIconButton>
  }
>
  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#">Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>
</Header>`;
  }
  const codeProps = name === "Separator" ? Object.fromEntries(Object.entries(props).filter(([k]) => k !== "style")) : props;
  const attrs = Object.entries(codeProps)
    .map(([k, v]) => jsxAttr(k, v))
    .join("");
  const tag = children ? `<${name}${attrs}>${children}</${name}>` : `<${name}${attrs} />`;
  return `import { ${name} } from "@nnavales/ui/react";\n\n${tag}`;
};

const buildSvelteCode = (name, props, children, vanillaHtml, classModifier) => {
  if (SVELTE_CSS_ONLY.has(name)) {
    const cls = [name === "Spacer" ? "spacer" : kebab(name), classModifier].filter(Boolean).join(" ");
    return `<div class="cluster">\n  <span>Left</span>\n  <div class="${cls}"></div>\n  <span>Right</span>\n</div>`;
  }
  if (name === "Center") {
    const attrs = Object.entries(props)
      .filter(([k]) => k !== "style")
      .map(([k, v]) => svelteAttr(k, v))
      .join("");
    return `<script>\n  import { ${name}, Badge } from "@nnavales/ui/svelte";\n</script>\n\n<${name}${attrs}>\n  <Badge>Centered</Badge>\n</${name}>`;
  }
  if (LAYOUT_CHILD_COMPONENTS.has(name)) {
    const attrs = Object.entries(props)
      .map(([k, v]) => svelteAttr(k, v))
      .join("");
    return `<script>\n  import { ${name}, Badge } from "@nnavales/ui/svelte";\n</script>\n\n<${name}${attrs}>\n  <Badge>One</Badge>\n  <Badge>Two</Badge>\n</${name}>`;
  }
  if (name === "Resizable") {
    const attrs = Object.entries(props)
      .map(([k, v]) => svelteAttr(k, v))
      .join("");
    return `<script>\n  import { ResizableGroup, ResizablePanel, ResizableHandle } from "@nnavales/ui/svelte";\n</script>\n\n<ResizableGroup${attrs}>\n  <ResizablePanel defaultSize={50}>Panel A</ResizablePanel>\n  <ResizableHandle />\n  <ResizablePanel defaultSize={50}>Panel B</ResizablePanel>\n</ResizableGroup>`;
  }
  if (name === "Toast") {
    const typeArg = props.type ? `, type: ${JSON.stringify(props.type)}` : "";
    return `<script>\n  import { Button, Toast } from "@nnavales/ui/svelte";\n</script>\n\n<Button onclick={() => Toast.show({ title: "Saved"${typeArg} })}>Show toast</Button>`;
  }
  if (name === "Header") {
    return `<script>
  import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/svelte";
</script>

<Header>
  {#snippet start()}
    <HeaderLogo href="/" aria-label="Home" />
  {/snippet}

  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#">Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>

  {#snippet end()}
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </HeaderIconButton>
  {/snippet}
</Header>`;
  }
  const codeProps = name === "Separator" ? Object.fromEntries(Object.entries(props).filter(([k]) => k !== "style")) : props;
  const attrs = Object.entries(codeProps)
    .map(([k, v]) => svelteAttr(k, v))
    .join("");
  const tag = children ? `<${name}${attrs}>${children}</${name}>` : `<${name}${attrs} />`;
  return `<script>\n  import { ${name} } from "@nnavales/ui/svelte";\n</script>\n\n${tag}`;
};

export const buildCanonicalMatrix = ({ components, reactComponents, svelteComponents, primaryClasses }) => {
  const matrix = {};
  for (const [name, coreEntry] of Object.entries(components)) {
    const rEntry = reactComponents[name] ?? { props: [], events: [], slots: [] };
    const sEntry = svelteComponents[name] ?? { props: [], events: [], slots: [] };
    const baseReactProps = specPropsFor(name, rEntry);
    const baseSvelteProps = specPropsFor(name, sEntry);
    const noDefaultChildren = new Set(["Empty"]);
    const reactChildren =
      CHILDREN_DEFAULTS[name] ?? (!noDefaultChildren.has(name) && rEntry.slots?.some((s) => s.name === "children") ? "Content" : null);
    const svelteChildren =
      CHILDREN_DEFAULTS[name] ?? (!noDefaultChildren.has(name) && sEntry.slots?.some((s) => s.name === "children") ? "Content" : null);
    const primaryClass = primaryClasses[name] ?? kebab(name);

    const cases = [];
    const seen = new Set();

    const addCase = (title, classModifier, propOverrides, kind = "prop", opts = {}) => {
      const key = JSON.stringify([classModifier ?? null, propOverrides ?? {}]);
      if (seen.has(key)) return;
      seen.add(key);

      const id =
        cases.length === 0
          ? "base"
          : classModifier
            ? `class-${slugOf(classModifier)}`
            : `prop-${slugOf(Object.entries(propOverrides).map(([k, v]) => `${k}-${v}`).join("-"))}`;

      const frameworkClass = opts.frameworkClass !== undefined ? opts.frameworkClass : classModifier;
      const rProps = { ...baseReactProps, ...propOverrides };
      if (frameworkClass) rProps.className = frameworkClass;

      const sProps = { ...baseSvelteProps, ...propOverrides };
      if (frameworkClass) sProps.class = frameworkClass;

      const vanillaPrimary = opts.replaceBaseClass ? (classModifier ?? primaryClass) : primaryClass;
      const vanillaModifier = opts.replaceBaseClass ? null : classModifier;
      const vanilla = buildVanillaCase(name, vanillaPrimary, vanillaModifier, propOverrides);

      // Demo-only visual aids for docs (kept out of code shown).
      if (name === "Center") {
        const minH = classModifier === "center-screen" ? "calc(var(--u) * 28)" : "calc(var(--u) * 20)";
        rProps.style = { minHeight: minH, border: "1px dashed var(--border)", borderRadius: "var(--radius)" };
        sProps.style = `min-height:${minH}; border:1px dashed var(--border); border-radius:var(--radius);`;
      }
      if (name === "Separator" && classModifier === "separator-vertical") {
        rProps.style = { minBlockSize: "calc(var(--u) * 6)" };
        sProps.style = "min-block-size: calc(var(--u) * 6);";
      }

      const reactCode = buildReactCode(name, rProps, reactChildren, frameworkClass);
      const svelteCode = buildSvelteCode(name, sProps, svelteChildren, vanilla.html, frameworkClass);

      cases.push({
        id,
        title,
        kind: cases.length === 0 ? "base" : kind,
        vanilla,
        react: {
          component: REACT_CSS_ONLY.has(name) ? null : name === "Resizable" ? "ResizableGroup" : name,
          props: rProps,
          children: reactChildren,
          code: reactCode,
        },
        svelte: {
          component: SVELTE_CSS_ONLY.has(name) ? null : name === "Resizable" ? "ResizableGroup" : name,
          props: sProps,
          children: svelteChildren,
          html: SVELTE_CSS_ONLY.has(name) ? vanilla.html : undefined,
          code: svelteCode,
        },
      });
    };

    // 1. Base case
    addCase(name, null, {}, "base");

    // 2. Class variants grouped by kind for predictable overview ordering.
    const skipClassVariants = new Set(["Stack", "Center", "Grid", "Separator", "Label", "Callout", "Button", "Checkbox", "Radio", "Switch", "Input", "Textarea", "Slider", "Select", "NativeSelect", "Calendar", "Combobox", "ToggleGroup", "Badge", "Avatar", "Progress", "Skeleton", "Spinner", "Toast", "MetricCard"]);
    if (!skipClassVariants.has(name)) {
      const classGroups = [
        ["Size", "size"],
        ["Variant", "variant"],
        ["Layout", "layout"],
      ];
      for (const [kind, caseKind] of classGroups) {
        for (const cls of coreEntry.classes ?? []) {
          if (cls.kind === kind) addCase(cls.name, cls.name, {}, caseKind);
        }
      }
      // Any other class kinds (keep after main groups).
      for (const cls of coreEntry.classes ?? []) {
        if (!["Size", "Variant", "Layout", "Base", "Part"].includes(cls.kind)) {
          addCase(cls.name, cls.name, {}, "other");
        }
      }
    }

    if (name === "Center") {
      addCase("screen", "center-screen", { screen: true }, "layout", { frameworkClass: null });
    }
    if (name === "Grid") {
      addCase("maxColumns: 4", null, { maxColumns: 4 }, "prop");
    }

    // 3. All literal/enum prop values across React, Svelte, and Core options
    const propValueMap = new Map();
    const collectPropValues = (list) => {
      for (const prop of list ?? []) {
        if (prop.name === "className" || prop.name === "class" || prop.name === "controller") continue;
        if (!prop.values?.length) continue;
        if (!propValueMap.has(prop.name)) propValueMap.set(prop.name, new Set());
        const set = propValueMap.get(prop.name);
        for (const v of prop.values) set.add(v);
      }
    };
    collectPropValues(rEntry.props);
    collectPropValues(sEntry.props);
    collectPropValues(coreEntry.options);

    for (const [propName, values] of propValueMap.entries()) {
      if (name === "Separator" && propName === "orientation") continue;
      if (name === "ScrollArea" && propName === "orientation") continue;
      if (name === "Label" && propName === "required") continue;
      if (name === "Callout" && propName === "tone") continue;
      if (name === "Button" && (propName === "variant" || propName === "size")) continue;
      if (name === "Input" && propName === "size") continue;
      if (name === "Textarea" && propName === "size") continue;
      if (name === "Checkbox" || name === "Radio" || name === "Switch") continue;
      if (name === "Slider" && propName === "orientation") continue;
      if (name === "Select") continue;
      if (name === "NativeSelect") continue;
      if (name === "Calendar") continue;
      if (name === "Combobox") continue;
      if (name === "ToggleGroup") continue;
      if (name === "Badge") continue;
      if (name === "Avatar") continue;
      if (name === "Progress") continue;
      if (name === "Skeleton") continue;
      if (name === "Spinner") continue;
      if (name === "Toast") continue;
      if (name === "MetricCard") continue;
      for (const value of values) {
        addCase(`${propName}: ${value}`, null, { [propName]: value });
      }
    }

    if (name === "Separator") {
      addCase("vertical", "separator-vertical", { orientation: "vertical" }, "layout", { frameworkClass: null });
    }
    if (name === "ScrollArea") {
      addCase("horizontal", null, { orientation: "horizontal" }, "prop", { frameworkClass: null });
    }
    if (name === "Field") {
      // Replace generic cases with real Field cases.
      cases.length = 0;
      seen.clear();
      addCase("Field", null, { title: "Email", htmlFor: "field-email" }, "base", { frameworkClass: null });
      addCase("with description", null, { title: "Email", htmlFor: "field-email-desc", description: "We will never share your email." }, "prop", { frameworkClass: null });
      addCase("error", null, { title: "Email", htmlFor: "field-email-err", error: "Enter a valid email address." }, "prop", { frameworkClass: null });
      addCase("horizontal", null, { title: "Notifications", htmlFor: "field-notify", horizontal: true }, "layout", { frameworkClass: null });

      for (const c of cases) {
        const id = c.react.props.htmlFor || "field-demo";
        const title = c.react.props.title || "Email";
        const desc = c.react.props.description;
        const err = c.react.props.error;
        const horizontal = c.react.props.horizontal;
        const isCheck = horizontal;
        const isBase = c.id === "base";
        if (isBase) {
          c.vanilla = {
            html: `<div class="field-group"><div class="field"><div class="field-content"><label class="field-title" for="field-name">Name</label></div><input id="field-name" class="input" type="text" placeholder="Jane Doe" /></div><div class="field"><div class="field-content"><label class="field-title" for="field-email">Email</label><p class="field-description">We will never share your email.</p></div><input id="field-email" class="input" type="email" placeholder="you@example.com" /></div></div>`,
            code: `<div class="field-group">\n  <div class="field">\n    <div class="field-content">\n      <label class="field-title" for="name">Name</label>\n    </div>\n    <input id="name" class="input" type="text" placeholder="Jane Doe" />\n  </div>\n  <div class="field">\n    <div class="field-content">\n      <label class="field-title" for="email">Email</label>\n      <p class="field-description">We will never share your email.</p>\n    </div>\n    <input id="email" class="input" type="email" placeholder="you@example.com" />\n  </div>\n</div>`,
          };
          c.react.children = null;
          c.svelte.children = null;
          c.react.code = `import { Field, FieldGroup } from "@nnavales/ui/react";\n\n<FieldGroup>\n  <Field title="Name" htmlFor="name">\n    <input id="name" className="input" type="text" placeholder="Jane Doe" />\n  </Field>\n  <Field title="Email" htmlFor="email" description="We will never share your email.">\n    <input id="email" className="input" type="email" placeholder="you@example.com" />\n  </Field>\n</FieldGroup>`;
          c.svelte.code = `<script>\n  import { Field, FieldGroup } from "@nnavales/ui/svelte";\n</script>\n\n<FieldGroup>\n  <Field title="Name" htmlFor="name">\n    <input id="name" class="input" type="text" placeholder="Jane Doe" />\n  </Field>\n  <Field title="Email" htmlFor="email" description="We will never share your email.">\n    <input id="email" class="input" type="email" placeholder="you@example.com" />\n  </Field>\n</FieldGroup>`;
          c.svelte.props = { ...c.react.props };
          continue;
        }
        const inputHtml = isCheck
          ? `<input id="${id}" class="checkbox" type="checkbox" />`
          : `<input id="${id}" class="input" type="email" placeholder="you@example.com" aria-invalid="${err ? "true" : "false"}"${err ? ` aria-describedby="${id}-error"` : ""} />`;
        const descHtml = desc ? `<p class="field-description">${desc}</p>` : "";
        const errHtml = err ? `<p class="field-error" id="${id}-error">${err}</p>` : "";
        const cls = horizontal ? "field field-horizontal" : "field";
        c.vanilla = {
          html: `<div class="${cls}"><div class="field-content"><label class="field-title" for="${id}">${title}</label>${descHtml}</div>${inputHtml}${errHtml}</div>`,
          code: `<div class="${cls}">\n  <div class="field-content">\n    <label class="field-title" for="${id}">${title}</label>${desc ? `\n    <p class="field-description">${desc}</p>` : ""}\n  </div>\n  ${inputHtml}${err ? `\n  <p class="field-error" id="${id}-error">${err}</p>` : ""}\n</div>`,
        };
        c.react.children = null;
        c.svelte.children = null;
        const propsLines = [`title="${title}"`, `htmlFor="${id}"`, desc ? `description="${desc}"` : null, err ? `error="${err}"` : null, horizontal ? "horizontal" : null].filter(Boolean);
        const propsStr = propsLines.join(" ");
        const inputReact = isCheck
          ? `<input id="${id}" className="checkbox" type="checkbox" />`
          : `<input id="${id}" className="input" type="email" placeholder="you@example.com" aria-invalid={${err ? "true" : "false"}}${err ? ` aria-describedby="${id}-error"` : ""} />`;
        const inputSvelte = isCheck
          ? `<input id="${id}" class="checkbox" type="checkbox" />`
          : `<input id="${id}" class="input" type="email" placeholder="you@example.com" aria-invalid={${err ? "true" : "false"}}${err ? ` aria-describedby="${id}-error"` : ""} />`;
        c.react.code = `import { Field } from "@nnavales/ui/react";\n\n<Field ${propsStr}>\n  ${inputReact}\n</Field>`;
        c.svelte.code = `<script>\n  import { Field } from "@nnavales/ui/svelte";\n</script>\n\n<Field ${propsStr}>\n  ${inputSvelte}\n</Field>`;
        c.svelte.props = { ...c.react.props };
      }
    }
    if (name === "MetricCard") {
      cases.length = 0;
      seen.clear();
      addCase("MetricCard", null, { title: "Revenue", value: "$12,400" }, "base", { frameworkClass: null });
      addCase("trend up", null, { title: "Revenue", value: "$12,400", trend: "up", __change: true }, "state", { frameworkClass: null });
      addCase("trend down", null, { title: "Churn", value: "3.2%", trend: "down", __changeDown: true }, "state", { frameworkClass: null });
      addCase("footer", null, { title: "Sessions", value: "1,204", __footer: true }, "prop", { frameworkClass: null });
      addCase("inverse", null, { title: "Bounce rate", value: "42%", trend: "up", inverse: true, __change: true }, "variant", { frameworkClass: null });
      addCase("sm", null, { title: "Revenue", value: "$12,400", trend: "up", size: "sm", __change: true }, "size", { frameworkClass: null });
      addCase("icon", null, { title: "Revenue", value: "$12,400", trend: "up", __change: true, __icon: true }, "prop", { frameworkClass: null });
      addCase("full", null, { title: "Revenue", value: "$12,400", trend: "up", __change: true, __changeLabel: true, __footer: true, __full: true }, "state", { frameworkClass: null });

      for (const c of cases) {
        const p = c.react.props;
        const title = p.title;
        const value = p.value;
        const trend = p.trend;
        const accent = Boolean(p.accent);
        const inverse = Boolean(p.inverse);
        const error = p.error;
        const hasChange = Boolean(p.__change || p.__changeDown);
        const hasFooter = Boolean(p.__footer);
        const hasChangeLabel = Boolean(p.__changeLabel);
        const size = p.size;
        const cls = ["metric-card", size === "sm" ? "metric-card-sm" : ""].filter(Boolean).join(" ");
        const changeValue = p.__changeDown ? "2.1%" : "12%";
        const changeArrow = trend === "up" ? "↑ " : trend === "down" ? "↓ " : "";
        const changeText2 = `${changeArrow}${changeValue}`;
        const trendColor = trend === "up" ? (inverse ? "var(--destructive)" : "var(--success)") : trend === "down" ? (inverse ? "var(--success)" : "var(--destructive)") : null;
        const changeLabelHtml = hasChangeLabel ? `<span class="metric-card-change-label">vs last month</span>` : "";
        const changeHtml = hasChange ? `<div class="metric-card-change"><span class="badge${trend ? " badge-custom" : ""}"${trendColor ? ` style=\"color: ${trendColor}\"` : ""}>${changeText2}</span>${changeLabelHtml}</div>` : "";
        const footerHtml = hasFooter ? `<div class="metric-card-footer">Updated just now</div>` : "";

        const full = Boolean(p.__full);
        const hasIcon = Boolean(p.__icon);
        const svgIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>';
        const iconHtml = full ? `<span class="metric-card-dot" style="color: var(--accent-green)" aria-hidden="true"></span>` : hasIcon ? `<span class="metric-card-icon">${svgIcon}</span>` : "";
        const actionsHtml = full ? `<div class="metric-card-actions"><button class="btn btn-icon" type="button" aria-label="More">⋯</button><div class="tooltip"><button class="btn btn-icon" type="button" aria-label="Refresh">↻</button><div class="tooltip-content">Refresh</div></div><button class="btn btn-icon" type="button" aria-label="Open">↗</button></div>` : "";
        c.vanilla = {
          html: `<div class="${cls}"><div class="metric-card-header">${iconHtml}<span class="metric-card-title">${title}</span>${actionsHtml}</div><div class="metric-card-value">${value}</div>${changeHtml}${footerHtml}</div>`,
          code: `<div class="${cls}">\n  <div class="metric-card-header">\n${full ? `    <span class="metric-card-dot" style="color: var(--accent-green)" aria-hidden="true"></span>\n` : hasIcon ? `    <span class="metric-card-icon">${svgIcon}</span>\n` : ""}    <span class="metric-card-title">${title}</span>\n${full ? `    <div class="metric-card-actions">\n      <button class="btn btn-icon" type="button" aria-label="More">⋯</button>\n      <div class="tooltip">\n        <button class="btn btn-icon" type="button" aria-label="Refresh">↻</button>\n        <div class="tooltip-content">Refresh</div>\n      </div>\n      <button class="btn btn-icon" type="button" aria-label="Open">↗</button>\n    </div>\n` : ""}  </div>\n  <div class="metric-card-value">${value}</div>\n${hasChange ? `  <div class="metric-card-change">\n    <span class="badge${trend ? " badge-custom" : ""}"${trendColor ? ` style=\"color: ${trendColor}\"` : ""}>${changeText2}</span>${hasChangeLabel ? `\n    <span class=\"metric-card-change-label\">vs last month</span>` : ""}\n  </div>\n` : ""}${hasFooter ? `  <div class="metric-card-footer">Updated just now</div>\n` : ""}</div>`,
        };
        c.react.children = null;
        c.svelte.children = null;
        const changeText = p.__changeDown ? "-2.1% vs last month" : "+12% vs last month";
        c.react.props = { title, value, ...(full ? { __dot: true, actions: "⋯" } : {}), ...(hasIcon ? { __icon: true } : {}), ...(trend ? { trend } : {}), ...(inverse ? { inverse: true } : {}), ...(size ? { size } : {}), ...(hasFooter ? { footer: "Updated just now" } : {}), ...(hasChange ? { change: changeValue } : {}), ...(hasChangeLabel ? { changeLabel: "vs last month" } : {}) };
        c.svelte.props = { ...c.react.props };
        const extra = `${size ? ` size="sm"` : ""}${inverse ? " inverse" : ""}${trend ? ` trend="${trend}"` : ""}${hasFooter ? ` footer="Updated just now"` : ""}${hasChange ? ` change="${changeValue}"` : ""}${hasChangeLabel ? ` changeLabel="vs last month"` : ""}`;
        if (full) {
          c.react.code = `import { MetricCard, Button, Tooltip } from "@nnavales/ui/react";\n\n<MetricCard\n  title="Revenue"\n  value="$12,400"\n  icon={<span className="metric-card-dot" style={{ color: "var(--accent-green)" }} aria-hidden="true" />}\n  actions={\n    <>\n      <Button icon aria-label="More">⋯</Button>\n      <Tooltip content="Refresh" trigger={<Button icon aria-label="Refresh">↻</Button>} />\n      <Button icon aria-label="Open">↗</Button>\n    </>\n  }\n  change="12%"\n  changeLabel="vs last month"\n  trend="up"\n  footer="Updated just now"\n/>`;
          c.svelte.code = `<script>\n  import { MetricCard, Button, Tooltip } from "@nnavales/ui/svelte";\n</script>\n\n{#snippet icon()}<span class="metric-card-dot" style="color: var(--accent-green)" aria-hidden="true"></span>{/snippet}\n{#snippet actions()}\n  <Button icon aria-label="More">⋯</Button>\n  <Tooltip content="Refresh"><Button icon aria-label="Refresh">↻</Button></Tooltip>\n  <Button icon aria-label="Open">↗</Button>\n{/snippet}\n\n<MetricCard\n  title="Revenue"\n  value="$12,400"\n  {icon}\n  {actions}\n  change="12%"\n  changeLabel="vs last month"\n  trend="up"\n  footer="Updated just now"\n/>`;
        } else {
          c.react.code = `import { MetricCard } from "@nnavales/ui/react";\n\n<MetricCard title="${title}" value="${value}"${extra} />`;
          c.svelte.code = `<script>\n  import { MetricCard } from "@nnavales/ui/svelte";\n</script>\n\n<MetricCard title="${title}" value="${value}"${extra} />`;
        }
      }
    }
    if (name === "Card") {
      cases.length = 0;
      seen.clear();
      addCase("Card", null, { __content: true }, "base", { frameworkClass: null });
      addCase("header", null, { __title: true, __description: true, __content: true }, "layout", { frameworkClass: null });
      addCase("action", null, { __title: true, __description: true, __action: true, __content: true }, "layout", { frameworkClass: null });
      addCase("footer", null, { __title: true, __description: true, __content: true, __footer: true }, "layout", { frameworkClass: null });
      addCase("footer separated", null, { __title: true, __description: true, __content: true, __footer: true, footerSeparated: true }, "variant", { frameworkClass: "card-footer-separated" });
      addCase("image", null, { __image: true, __title: true, __description: true, __content: true }, "layout", { frameworkClass: null });
      addCase("cover", null, { __image: true, __title: true, __description: true, __content: true, cover: true }, "variant", { frameworkClass: "card-cover" });
      addCase("portrait", null, { __image: true, __title: true, __content: true, __portrait: true }, "layout", { frameworkClass: null });
      addCase("compact", null, { __title: true, __description: true, __content: true, __footer: true, size: "compact" }, "size", { frameworkClass: "card-compact" });
      addCase("interactive", null, { __title: true, __description: true, __content: true, interactive: true }, "state", { frameworkClass: "card-interactive" });
      addCase("inset", null, { __title: true, __content: true, __inset: true }, "layout", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        const hasImage = Boolean(p.__image);
        const hasTitle = Boolean(p.__title);
        const hasDescription = Boolean(p.__description);
        const hasAction = Boolean(p.__action);
        const hasContent = Boolean(p.__content);
        const hasFooter = Boolean(p.__footer);
        const hasInset = Boolean(p.__inset);
        const cover = Boolean(p.cover);
        const interactive = Boolean(p.interactive);
        const footerSeparated = Boolean(p.footerSeparated);
        const portrait = Boolean(p.__portrait);
        const size = p.size;
        const cls = ["card", cover ? "card-cover" : "", size === "compact" ? "card-compact" : size === "spacious" ? "card-spacious" : "", interactive ? "card-interactive" : ""].filter(Boolean).join(" ");
        const styleAttr = portrait ? ' style="width: calc(var(--u) * 48); min-block-size: calc(var(--u) * 72);"': "";
        const styleProp = portrait ? ' style={{ width: "calc(var(--u) * 48)", minBlockSize: "calc(var(--u) * 72)" }}' : "";
        const styleSvelte = portrait ? ' style="width: calc(var(--u) * 48); min-block-size: calc(var(--u) * 72);"' : "";
        const img = '<img class="card-image" src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80" alt="Product photo">';
        const headerInner = (hasTitle || hasDescription || hasAction)
          ? `<div class="card-header-row"><div class="card-header-text">${hasTitle ? '<div class="card-title">Card title</div>' : ""}${hasDescription ? '<div class="card-description">Short description.</div>' : ""}</div>${hasAction ? '<div class="card-action"><button class="btn btn-icon" type="button" aria-label="More">⋯</button></div>' : ""}</div>`
          : "";
        const header = headerInner ? `<div class="card-header">${headerInner}</div>` : "";
        const content = hasContent ? `<div class="card-content">${hasInset ? '<div class="card-inset">Nested content.</div>' : "Card content."}</div>` : "";
        const footer = hasFooter ? `<div class="card-footer${footerSeparated ? " card-footer-separated" : ""}"><span style="font-size: var(--text-xs); color: var(--muted-foreground);">Footer</span></div>` : "";
        const parts = `${hasImage ? img : ""}${header}${content}${footer}`;
        const codeHeader = headerInner
          ? `  <div class="card-header">\n    <div class="card-header-row">\n      <div class="card-header-text">\n${hasTitle ? '        <div class="card-title">Card title</div>\n' : ""}${hasDescription ? '        <div class="card-description">Short description.</div>\n' : ""}      </div>\n${hasAction ? '      <div class="card-action">\n        <button class="btn btn-icon" type="button" aria-label="More">⋯</button>\n      </div>\n' : ""}    </div>\n  </div>\n`
          : "";
        c.vanilla = { html: `<div class="${cls}"${styleAttr}>${parts}</div>`, code: `<div class="${cls}"${styleAttr}>\n${hasImage ? `  ${img}\n` : ""}${codeHeader}${hasContent ? `  <div class="card-content">${hasInset ? '\n    <div class="card-inset">Nested content.</div>\n  ' : "Card content."}</div>\n` : ""}${hasFooter ? `  <div class="card-footer${footerSeparated ? " card-footer-separated" : ""}">Footer</div>\n` : ""}</div>` };
        c.react.children = hasContent ? (hasInset ? "__INSET__" : "Card content.") : null;
        c.svelte.children = hasContent ? (hasInset ? "__INSET__" : "Card content.") : null;
        c.react.props = { ...(cover ? { cover: true } : {}), ...(interactive ? { interactive: true } : {}), ...(size ? { size } : {}), ...(hasImage ? { __image: true } : {}), ...(hasTitle ? { title: "Card title" } : {}), ...(hasDescription ? { description: "Short description." } : {}), ...(hasAction ? { __action: true } : {}), ...(hasFooter ? { __footer: true } : {}), ...(footerSeparated ? { footerSeparated: true } : {}), ...(hasInset ? { __inset: true } : {}), ...(portrait ? { __portrait: true } : {}) };
        c.svelte.props = { ...c.react.props };
        const rProps = `${cover ? " cover" : ""}${interactive ? " interactive" : ""}${size ? ` size="${size}"` : ""}`;
        const imgProp = hasImage ? `\n  image={<img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80" alt="Product photo" />}` : "";
        const titleProp = hasTitle ? `\n  title="Card title"` : "";
        const descProp = hasDescription ? `\n  description="Short description."` : "";
        const actionProp = hasAction ? `\n  action={<Button icon aria-label="More">⋯</Button>}` : "";
        const footerProp = hasFooter ? `\n  footer={<span>Footer</span>}${footerSeparated ? "\n  footerSeparated" : ""}` : "";
        const body = hasInset ? `\n  <div className="card-inset">Nested content.</div>\n` : hasContent ? "\n  Card content.\n" : "";
        c.react.code = `import { Card${hasAction ? ", Button" : ""} } from "@nnavales/ui/react";\n\n<Card${rProps}${imgProp}${titleProp}${descProp}${actionProp}${footerProp}${styleProp}>${body}</Card>`;
        const sImg = hasImage ? `\n  {#snippet image()}<img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80" alt="Product photo" />{/snippet}` : "";
        const sAction = hasAction ? `\n  {#snippet action()}<Button icon aria-label="More">⋯</Button>{/snippet}` : "";
        const sFooter = hasFooter ? `\n  {#snippet footer()}<span>Footer</span>{/snippet}` : "";
        const sBody = hasInset ? `\n  <div class="card-inset">Nested content.</div>\n` : hasContent ? "\n  Card content.\n" : "";
        c.svelte.code = `<script>\n  import { Card${hasAction ? ", Button" : ""} } from "@nnavales/ui/svelte";\n</script>\n${sImg}${sAction}${sFooter}\n\n<Card${rProps}${hasImage ? " {image}" : ""}${hasTitle ? ' title="Card title"' : ""}${hasDescription ? ' description="Short description."' : ""}${hasAction ? " {action}" : ""}${hasFooter ? " {footer}" : ""}${footerSeparated ? " footerSeparated" : ""}${styleSvelte}>${sBody}</Card>`;
      }
    }
    if (name === "Item") {
      cases.length = 0;
      seen.clear();
      addCase("Item", null, { title: "Item title", description: "Item description." }, "base", { frameworkClass: null });
      addCase("icon", null, { title: "Item title", description: "Item description.", __icon: true }, "layout", { frameworkClass: null });
      addCase("image", null, { title: "Item title", description: "Item description.", __image: true }, "layout", { frameworkClass: null });
      addCase("actions", null, { title: "Item title", description: "Item description.", __actions: true }, "layout", { frameworkClass: null });
      addCase("link", null, { title: "Item title", description: "Item description.", href: "#" }, "state", { frameworkClass: "item-link" });
      for (const c of cases) {
        const p = c.react.props;
        const title = p.title;
        const description = p.description;
        const href = p.href;
        const hasIcon = Boolean(p.__icon);
        const hasImage = Boolean(p.__image);
        const hasActions = Boolean(p.__actions);
        const cls = ["item", href ? "item-link" : ""].filter(Boolean).join(" ");
        const iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>';
        const mediaHtml = hasImage
          ? '<span class="item-media item-media-image"><img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80" alt="" /></span>'
          : hasIcon
          ? `<span class="item-media"><span class="item-media-icon">${iconSvg}</span></span>`
          : "";
        const actionsHtml = hasActions ? '<div class="item-actions"><button class="btn btn-icon" type="button" aria-label="More">⋯</button></div>' : "";
        const inner = `${mediaHtml}<p class="item-title">${title}</p>${description ? `<p class="item-description">${description}</p>` : ""}${actionsHtml}`;
        const tag = href ? "a" : "div";
        const hrefAttr = href ? ` href="${href}"` : "";
        c.vanilla = { html: `<${tag} class="${cls}"${hrefAttr}>${inner}</${tag}>`, code: `<${tag} class="${cls}"${hrefAttr}>\n${hasImage ? '  <span class="item-media item-media-image">\n    <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80" alt="" />\n  </span>\n' : hasIcon ? `  <span class="item-media">\n    <span class="item-media-icon">${iconSvg}</span>\n  </span>\n` : ""}  <p class="item-title">${title}</p>\n${description ? `  <p class="item-description">${description}</p>\n` : ""}${hasActions ? '  <div class="item-actions">\n    <button class="btn btn-icon" type="button" aria-label="More">⋯</button>\n  </div>\n' : ""}</${tag}>` };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { title, ...(description ? { description } : {}), ...(href ? { href } : {}), ...(hasIcon ? { __icon: true } : {}), ...(hasImage ? { imageSrc: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80", imageAlt: "" } : {}), ...(hasActions ? { __actions: true } : {}) };
        c.svelte.props = { ...c.react.props };
        const rProps = [`title="${title}"`, description ? `description="${description}"` : "", href ? `href="#"` : "", hasImage ? `imageSrc="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80" imageAlt=""` : "", hasIcon ? `icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>}` : "", hasActions ? `actions={<Button icon aria-label="More">⋯</Button>}` : ""].filter(Boolean).join(" ");
        c.react.code = `import { Item${hasActions ? ", Button" : ""} } from "@nnavales/ui/react";\n\n<Item ${rProps} />`;
        const sProps = [`title="${title}"`, description ? `description="${description}"` : "", href ? `href="#"` : "", hasImage ? `imageSrc="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80" imageAlt=""` : "", hasActions ? `{actions}` : ""].filter(Boolean).join(" ");
        const sIcon = hasIcon ? `{#snippet icon()}${iconSvg}{/snippet}\n` : "";
        const sActions = hasActions ? `{#snippet actions()}<Button icon aria-label="More">⋯</Button>{/snippet}\n` : "";
        c.svelte.code = `<script>\n  import { Item${hasActions ? ", Button" : ""} } from "@nnavales/ui/svelte";\n</script>\n\n${sIcon}${sActions}<Item ${sProps}${hasIcon ? " {icon}" : ""} />`;
      }
    }
    if (name === "Sheet") {
      cases.length = 0;
      seen.clear();
      const sideCases = [
        { title: "Sheet", side: "right", floating: false },
        { title: "Left", side: "left", floating: false },
        { title: "Top", side: "top", floating: false },
        { title: "Bottom", side: "bottom", floating: false },
        { title: "Floating", side: "right", floating: true },
      ];
      for (const sc of sideCases) addCase(sc.title, null, { side: sc.side, floating: sc.floating || undefined }, "variant", { frameworkClass: null });
      for (let i = 0; i < cases.length; i++) {
        const c = cases[i];
        const sc = sideCases[i];
        const cls = ["sheet", `sheet-${sc.side}`, sc.floating ? "sheet-floating" : "", "modal"].filter(Boolean).join(" ");
        const title = "Sheet title";
        const desc = "Sheet description.";
        const id = `demo-sheet-${sc.title.toLowerCase()}`;
        const html = `<button type="button" class="btn modal-open" data-modal-target="${id}">Open sheet</button>
<aside class="${cls}" id="${id}" role="dialog" aria-modal="true" aria-label="${title}" hidden>
  <div class="sheet-header">
    <h2 class="sheet-title">${title}</h2>
    <p class="sheet-description">${desc}</p>
  </div>
  <div class="sheet-content">Sheet content goes here.</div>
  <div class="sheet-footer">
    <button type="button" class="btn btn-secondary modal-close">Close</button>
  </div>
</aside>`;
        const code = `<button type="button" class="btn modal-open" data-modal-target="${id}">Open sheet</button>

<aside class="${cls}" id="${id}" role="dialog" aria-modal="true" aria-label="${title}" hidden>
  <div class="sheet-header">
    <h2 class="sheet-title">${title}</h2>
    <p class="sheet-description">${desc}</p>
  </div>
  <div class="sheet-content">Sheet content goes here.</div>
  <div class="sheet-footer">
    <button type="button" class="btn btn-secondary modal-close">Close</button>
  </div>
</aside>`;
        const sideProp = sc.side !== "right" ? ` side="${sc.side}"` : "";
        const floatingProp = sc.floating ? " floating" : "";
        const react = `import { useState } from "react";
import { Sheet, Button } from "@nnavales/ui/react";

const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Open sheet</Button>
<Sheet
  open={open}
  onOpenChange={({ open }) => setOpen(open)}
  title="${title}"
  description="${desc}"${sideProp}${floatingProp}
  footer={<Button variant="secondary" className="modal-close">Close</Button>}
>
  Sheet content goes here.
</Sheet>`;
        const svelte = `<script>
  import { Sheet, Button } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open sheet</Button>
<Sheet
  {open}
  onOpenChange={(d) => (open = d.open)}
  title="${title}"
  description="${desc}"${sideProp}${floatingProp}
>
  Sheet content goes here.
  {#snippet footer()}
    <Button variant="secondary" class="modal-close">Close</Button>
  {/snippet}
</Sheet>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { title, description: desc, side: sc.side, floating: sc.floating || undefined };
        c.svelte.props = { title, description: desc, side: sc.side, floating: sc.floating || undefined };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Dialog") {
      cases.length = 0;
      seen.clear();
      addCase("Dialog", null, {}, "base", { frameworkClass: null });
      addCase("Centered", null, { centered: true }, "variant", { frameworkClass: null });
      addCase("Destructive", null, { destructive: true }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const centered = c.title === "Centered";
        const destructive = c.title === "Destructive";
        const cls = ["dialog", centered ? "dialog-centered" : "", destructive ? "dialog-destructive" : ""].filter(Boolean).join(" ");
        const icon = destructive
          ? '<span class="dialog-icon"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg></span></span>'
          : '<span class="dialog-icon"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path></svg></span></span>';
        const title = destructive ? "Delete item?" : centered ? "Invite member" : "Save changes?";
        const desc = destructive ? "This action cannot be undone." : centered ? "Send an invitation to collaborate." : "Your changes will be applied.";
        const footer = destructive
          ? '<div class="dialog-footer"><button type="button" class="btn btn-secondary modal-close">Cancel</button><button type="button" class="btn btn-destructive">Delete</button></div>'
          : '<div class="dialog-footer"><button type="button" class="btn btn-secondary modal-close">Cancel</button><button type="button" class="btn">Continue</button></div>';
        const id = `demo-dialog-${c.title.toLowerCase()}`;
        const html = `<button type="button" class="btn modal-open" data-modal-target="${id}">Open dialog</button>
<div class="${cls}" id="${id}" role="dialog" aria-modal="true" aria-label="${title}" hidden>
  <div class="dialog-header">
    ${icon}
    <h2 class="dialog-title">${title}</h2>
    <p class="dialog-description">${desc}</p>
  </div>
  <div class="dialog-content">Dialog content goes here.</div>
  ${footer}
</div>`;
        const code = `<button type="button" class="btn modal-open" data-modal-target="${id}">Open dialog</button>

<div class="${cls}" id="${id}" role="dialog" aria-modal="true" aria-label="${title}" hidden>
  <div class="dialog-header">
    ${icon}
    <h2 class="dialog-title">${title}</h2>
    <p class="dialog-description">${desc}</p>
  </div>
  <div class="dialog-content">Dialog content goes here.</div>
  ${footer}
</div>`;
        const reactProps = [centered ? " centered" : "", destructive ? " destructive" : ""].join("");
        const iconSvg = destructive
          ? '<path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />'
          : '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />';
        const react = `import { useState } from "react";
import { Dialog, Button } from "@nnavales/ui/react";

const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Open dialog</Button>
<Dialog
  open={open}
  onOpenChange={({ open }) => setOpen(open)}
  title="${title}"
  description="${desc}"${reactProps}
  icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">${iconSvg}</svg>}
  footer={<><Button variant="secondary" className="modal-close">Cancel</Button><Button${destructive ? ' variant="destructive"' : ""}>${destructive ? "Delete" : "Continue"}</Button></>}
>
  Dialog content goes here.
</Dialog>`;
        const svelte = `<script>
  import { Dialog, Button } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open dialog</Button>
<Dialog
  {open}
  onOpenChange={(d) => (open = d.open)}
  title="${title}"
  description="${desc}"${centered ? " centered" : ""}${destructive ? " destructive" : ""}
>
  {#snippet icon()}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconSvg}</svg>
  {/snippet}
  Dialog content goes here.
  {#snippet footer()}
    <Button variant="secondary" class="modal-close">Cancel</Button>
    <Button${destructive ? ' variant="destructive"' : ""}>${destructive ? "Delete" : "Continue"}</Button>
  {/snippet}
</Dialog>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { title, description: desc, centered: centered || undefined, destructive: destructive || undefined };
        c.svelte.props = { title, description: desc, centered: centered || undefined, destructive: destructive || undefined };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Modal") {
      cases.length = 0;
      seen.clear();
      addCase("Modal", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<button type="button" class="btn modal-open" data-modal-target="demo-modal">Open modal</button>
<div class="modal" id="demo-modal" role="dialog" aria-modal="true" aria-label="Modal" hidden>
  <div class="card" style="position:fixed;inset:0;z-index:calc(var(--z-floating) + 1);width:min(calc(var(--u) * 96), calc(100vw - var(--spacing-8)));height:max-content;margin:auto;">
    <div class="card-header">
      <h2 class="card-title">Modal title</h2>
      <p class="card-description">Add your content here.</p>
    </div>
    <div class="card-footer">
      <button type="button" class="btn btn-secondary modal-close">Close</button>
      <button type="button" class="btn">Continue</button>
    </div>
  </div>
</div>`;
        const code = `<button type="button" class="btn modal-open" data-modal-target="demo-modal">Open modal</button>

<div class="modal" id="demo-modal" role="dialog" aria-modal="true" aria-label="Modal" hidden>
  <div class="card" style="position:fixed;inset:0;z-index:calc(var(--z-floating) + 1);width:min(calc(var(--u) * 96), calc(100vw - var(--spacing-8)));height:max-content;margin:auto;">
    <div class="card-header">
      <h2 class="card-title">Modal title</h2>
      <p class="card-description">Add your content here.</p>
    </div>
    <div class="card-footer">
      <button type="button" class="btn btn-secondary modal-close">Close</button>
      <button type="button" class="btn">Continue</button>
    </div>
  </div>
</div>`;
        const react = `import { useState } from "react";
import { Modal, Button } from "@nnavales/ui/react";

const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Open modal</Button>
<Modal label="Modal" open={open} onOpenChange={({ open }) => setOpen(open)}>
  <div className="card" style={{ position: "fixed", inset: 0, zIndex: "calc(var(--z-floating) + 1)", width: "min(calc(var(--u) * 96), calc(100vw - var(--spacing-8)))", height: "max-content", margin: "auto" }}>
    <div className="card-header">
      <h2 className="card-title">Modal title</h2>
      <p className="card-description">Add your content here.</p>
    </div>
    <div className="card-footer">
      <Button variant="secondary" className="modal-close">Close</Button>
      <Button>Continue</Button>
    </div>
  </div>
</Modal>`;
        const svelte = `<script>
  import { Modal, Button } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open modal</Button>
<Modal label="Modal" {open} onOpenChange={(d) => (open = d.open)}>
  <div class="card" style="position:fixed;inset:0;z-index:calc(var(--z-floating) + 1);width:min(calc(var(--u) * 96), calc(100vw - var(--spacing-8)));height:max-content;margin:auto;">
    <div class="card-header">
      <h2 class="card-title">Modal title</h2>
      <p class="card-description">Add your content here.</p>
    </div>
    <div class="card-footer">
      <Button variant="secondary" class="modal-close">Close</Button>
      <Button>Continue</Button>
    </div>
  </div>
</Modal>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Mermaid") {
      cases.length = 0;
      seen.clear();
      addCase("Mermaid", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const source = "graph TD; A-->B;";
        const html = `<pre class="mermaid"><code class="mermaid-source">${source}</code><div class="mermaid-render"></div></pre>`;
        const react = `import { Mermaid } from "@nnavales/ui/react";

<Mermaid source={"${source}"} />`;
        const svelte = `<script>
  import { Mermaid } from "@nnavales/ui/svelte";
</script>

<Mermaid source={"${source}"} />`;
        c.vanilla = { html, code: html };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { source };
        c.svelte.props = { source };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "AmbientBackground") {
      cases.length = 0;
      seen.clear();
      addCase("AmbientBackground", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<section class="hero" data-accent="var(--primary)" style="min-height:180px;padding:var(--spacing-8);">
  <div class="ambient-background-content stack">
    <h2 class="heading-3">Ambient background</h2>
    <p class="muted">Animated backdrop layers.</p>
  </div>
</section>`;
        const code = html;
        const react = `import { AmbientBackground } from "@nnavales/ui/react";

<AmbientBackground accent="var(--primary)" style={{ minHeight: 180, padding: "var(--spacing-8)" }}>
  <div className="ambient-background-content stack">
    <h2 className="heading-3">Ambient background</h2>
    <p className="muted">Animated backdrop layers.</p>
  </div>
</AmbientBackground>`;
        const svelte = `<script>
  import { AmbientBackground } from "@nnavales/ui/svelte";
</script>

<AmbientBackground accent="var(--primary)" style="min-height:180px;padding:var(--spacing-8);">
  <div class="ambient-background-content stack">
    <h2 class="heading-3">Ambient background</h2>
    <p class="muted">Animated backdrop layers.</p>
  </div>
</AmbientBackground>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Resizable") {
      cases.length = 0;
      seen.clear();
      addCase("Resizable", null, {}, "base", { frameworkClass: null });
      addCase("Vertical", null, { vertical: true }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const vertical = c.title === "Vertical";
        const cls = vertical ? "resizable-group resizable-vertical" : "resizable-group";
        const style = vertical ? " style=\"height:240px;\"" : "";
        const html = `<div class="${cls}"${style}>
  <div class="resizable-panel" data-default-size="50"><div class="card" style="height:100%;padding:var(--spacing-4);">Panel A</div></div>
  <div class="resizable-handle resizable-handle-visible"></div>
  <div class="resizable-panel" data-default-size="50"><div class="card" style="height:100%;padding:var(--spacing-4);">Panel B</div></div>
</div>`;
        const code = html;
        const react = `import { ResizableGroup, ResizablePanel, ResizableHandle } from "@nnavales/ui/react";

<ResizableGroup${vertical ? " vertical" : ""}${vertical ? ' style={{ height: 240 }}' : ""}>
  <ResizablePanel defaultSize={50}><div className="card" style={{ height: "100%", padding: "var(--spacing-4)" }}>Panel A</div></ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={50}><div className="card" style={{ height: "100%", padding: "var(--spacing-4)" }}>Panel B</div></ResizablePanel>
</ResizableGroup>`;
        const svelte = `<script>
  import { ResizableGroup, ResizablePanel, ResizableHandle } from "@nnavales/ui/svelte";
</script>

<ResizableGroup${vertical ? " vertical" : ""}${vertical ? ' style="height:240px;"' : ""}>
  <ResizablePanel defaultSize={50}><div class="card" style="height:100%;padding:var(--spacing-4);">Panel A</div></ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={50}><div class="card" style="height:100%;padding:var(--spacing-4);">Panel B</div></ResizablePanel>
</ResizableGroup>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = vertical ? { vertical: true } : {};
        c.svelte.props = vertical ? { vertical: true } : {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Carousel") {
      cases.length = 0;
      seen.clear();
      addCase("Carousel", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<div class="carousel">
  <div class="carousel-viewport">
    <div class="carousel-content">
      <div class="carousel-item"><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></div>
      <div class="carousel-item"><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></div>
      <div class="carousel-item"><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></div>
    </div>
  </div>
  <div class="carousel-controls">
    <button type="button" class="btn btn-icon carousel-prev" aria-label="Previous slide"></button>
    <div class="carousel-dots"></div>
    <button type="button" class="btn btn-icon carousel-next" aria-label="Next slide"></button>
  </div>
</div>`;
        const code = html;
        const react = `import { Carousel, CarouselItem } from "@nnavales/ui/react";

<Carousel>
  <CarouselItem><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CarouselItem>
  <CarouselItem><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CarouselItem>
  <CarouselItem><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CarouselItem>
</Carousel>`;
        const svelte = `<script>
  import { Carousel, CarouselItem } from "@nnavales/ui/svelte";
</script>

<Carousel>
  <CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></CarouselItem>
  <CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></CarouselItem>
  <CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></CarouselItem>
</Carousel>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Chart") {
      cases.length = 0;
      seen.clear();
      const layoutBarData = {
        labels: ["Q1", "Q2", "Q3", "Q4"],
        series: [{ name: "Revenue", data: [42, 58, 71, 64] }],
      };
      const exampleControls = [
        {
          id: "range",
          label: "Range",
          type: "select",
          value: "quarter",
          options: [
            { value: "quarter", label: "Quarter" },
            { value: "year", label: "Year" },
          ],
        },
        {
          id: "labels",
          label: "Labels",
          type: "toggle",
          value: "off",
          options: [
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
          ],
        },
      ];
      const chartCases = [
        {
          id: "base",
          title: "Line",
          kind: "base",
          config: {
            preset: "line",
            data: {
              labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
              series: [{ name: "Visits", data: [120, 200, 150, 80, 70] }],
            },
          },
        },
        {
          id: "layout-card",
          title: "Card",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            card: true,
          },
        },
        {
          id: "layout-legend-strip",
          title: "Legend strip",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            legend: true,
          },
        },
        {
          id: "layout-title",
          title: "Card with title",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            title: "Quarterly revenue",
          },
        },
        {
          id: "layout-title-description",
          title: "Card with description",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            title: "Quarterly revenue",
            description: "Revenue across four quarters.",
          },
        },
        {
          id: "layout-title-legend",
          title: "Card with title and legend",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            title: "Quarterly revenue",
            legend: true,
          },
        },
        {
          id: "layout-expand",
          title: "Card with expand",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            title: "Quarterly revenue",
            expand: true,
          },
        },
        {
          id: "layout-full-header",
          title: "Full header",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            title: "Quarterly revenue",
            description: "Title, description, legend and expand.",
            legend: true,
            expand: true,
          },
        },
        {
          id: "layout-chrome-no-card",
          title: "Chrome without card",
          kind: "layout",
          config: {
            preset: "bar",
            data: layoutBarData,
            title: "Quarterly revenue",
            description: "card: false keeps the header chrome only.",
            legend: true,
            expand: true,
            card: false,
          },
        },
        {
          id: "area",
          title: "Area",
          config: {
            preset: "area",
            data: {
              labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
              series: [{ name: "Revenue", data: [42, 58, 71, 64, 80, 92] }],
            },
          },
        },
        {
          id: "area-stacked",
          title: "Stacked Area",
          config: {
            preset: "area-stacked",
            data: {
              labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
              series: [
                { name: "Desktop", data: [120, 132, 101, 134, 90] },
                { name: "Mobile", data: [80, 92, 74, 110, 68] },
              ],
            },
          },
        },
        {
          id: "bar",
          title: "Bar",
          config: {
            preset: "bar",
            data: {
              labels: ["Q1", "Q2", "Q3", "Q4"],
              series: [{ name: "Revenue", data: [42, 58, 71, 64] }],
            },
          },
        },
        {
          id: "bar-grouped",
          title: "Grouped Bar",
          config: {
            preset: "bar-grouped",
            data: {
              labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
              series: [
                { name: "Desktop", data: [120, 132, 101, 134, 90] },
                { name: "Mobile", data: [80, 92, 74, 110, 68] },
              ],
            },
          },
        },
        {
          id: "bar-stacked",
          title: "Stacked Bar",
          config: {
            preset: "bar-stacked",
            data: {
              labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
              series: [
                { name: "Direct", data: [30, 40, 35, 50, 49] },
                { name: "Search", data: [20, 22, 21, 24, 20] },
                { name: "Social", data: [12, 18, 15, 16, 14] },
              ],
            },
          },
        },
        {
          id: "bar-horizontal-stacked",
          title: "Horizontal Bar",
          config: {
            preset: "bar-horizontal-stacked",
            data: {
              labels: ["Team A", "Team B", "Team C"],
              series: [
                { name: "Done", data: [12, 18, 9] },
                { name: "In progress", data: [5, 7, 6] },
                { name: "Todo", data: [3, 2, 8] },
              ],
            },
          },
        },
        {
          id: "waterfall",
          title: "Waterfall",
          config: {
            preset: "waterfall",
            data: {
              steps: [
                { name: "Start", delta: 120 },
                { name: "Sales", delta: 45 },
                { name: "Refunds", delta: -18 },
                { name: "Costs", delta: -32 },
                { name: "End", delta: null },
              ],
            },
          },
        },
        {
          id: "pie",
          title: "Pie",
          config: {
            preset: "pie",
            data: {
              items: [
                { name: "Direct", value: 45 },
                { name: "Search", value: 30 },
                { name: "Social", value: 15 },
                { name: "Referral", value: 10 },
              ],
              seriesName: "Traffic",
              valueLabel: "Visits",
              shareLabel: "Share",
            },
          },
        },
        {
          id: "scatter",
          title: "Scatter",
          config: {
            preset: "scatter",
            data: {
              labels: ["A", "B", "C", "D", "E"],
              points: [[10, 20], [25, 35], [40, 28], [55, 60], [70, 45]],
              seriesName: "Items",
              xLabel: "X",
              yLabel: "Y",
            },
          },
        },
        {
          id: "quadrant",
          title: "Quadrant",
          config: {
            preset: "quadrant",
            data: {
              items: [
                { name: "Lutheran", x: -45, y: 55 },
                { name: "Presbyterian", x: -25, y: 38 },
                { name: "Methodist", x: -22, y: 12 },
                { name: "Anglican", x: 18, y: 62 },
                { name: "Eastern Orthodox", x: 48, y: 48 },
                { name: "Catholic", x: 78, y: 68 },
                { name: "Oriental Orthodox", x: 58, y: 18 },
                { name: "Baptist", x: -42, y: -28 },
                { name: "Pentecostal", x: -18, y: -42 },
                { name: "Evangelical", x: -62, y: -68 },
                { name: "Church of Christ", x: -28, y: -72 },
                { name: "Jehovah Witness", x: 38, y: -18 },
                { name: "Latter-Day Saint", x: 72, y: -38 },
                { name: "Seventh-Day Adventist", x: 42, y: -60 },
              ],
              xAxis: { left: "Decentralized", right: "Centralized", min: -100, max: 100 },
              yAxis: { top: "Institutional", bottom: "Personal", min: -100, max: 100 },
            },
          },
        },
        {
          id: "bubble",
          title: "Bubble",
          config: {
            preset: "bubble",
            data: {
              labels: ["A", "B", "C"],
              groups: [
                { name: "Product A", points: [[20, 30, 40], [40, 50, 20]] },
                { name: "Product B", points: [[30, 20, 25], [60, 70, 35]] },
              ],
              amountLabel: "Amount",
              frequencyLabel: "Frequency",
              ticketLabel: "Ticket",
            },
          },
        },
        {
          id: "histogram",
          title: "Histogram",
          config: {
            preset: "histogram",
            data: {
              bins: [[0, 5], [10, 18], [20, 32], [30, 14], [40, 6]],
              min: 0,
              max: 50,
              binWidth: 10,
              amountLabel: "Amount",
              frequencyLabel: "Count",
              rangeLabel: "Range",
              tooltipTitle: "Distribution",
            },
          },
        },
        {
          id: "boxplot",
          title: "Boxplot",
          config: {
            preset: "boxplot",
            data: {
              categories: ["Mon", "Tue", "Wed", "Thu"],
              boxes: [
                [10, 20, 30, 40, 50],
                [15, 25, 35, 45, 55],
                [8, 18, 28, 38, 48],
                [12, 22, 32, 42, 52],
              ],
              outliers: [[0, 2], [3, 60]],
              boxLabel: "Box",
              outlierLabel: "Outlier",
              minLabel: "Min",
              q1Label: "Q1",
              medianLabel: "Median",
              q3Label: "Q3",
              maxLabel: "Max",
              outlierValueLabel: "Value",
            },
          },
        },
        {
          id: "heatmap-cartesian",
          title: "Heatmap",
          config: {
            preset: "heatmap-cartesian",
            data: {
              categories: ["Mon", "Tue", "Wed", "Thu", "Fri"],
              months: ["Jan", "Feb", "Mar", "Apr"],
              matrix: [
                [0, 0, 5], [1, 0, 12], [2, 0, 8], [3, 0, 15], [4, 0, 6],
                [0, 1, 9], [1, 1, 20], [2, 1, 14], [3, 1, 7], [4, 1, 11],
                [0, 2, 3], [1, 2, 8], [2, 2, 18], [3, 2, 10], [4, 2, 13],
                [0, 3, 16], [1, 3, 6], [2, 3, 9], [3, 3, 22], [4, 3, 4],
              ],
              seriesName: "Activity",
              amountLabel: "Value",
              visualMin: 0,
              visualMax: 25,
              highLabel: "High",
              lowLabel: "Low",
            },
          },
        },
        {
          id: "candlestick",
          title: "Candlestick",
          config: {
            preset: "candlestick",
            data: {
              labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
              ohlc: [
                [20, 34, 10, 38],
                [40, 35, 30, 50],
                [31, 38, 33, 44],
                [38, 15, 5, 42],
                [15, 25, 12, 30],
              ],
              seriesName: "Price",
              openLabel: "Open",
              closeLabel: "Close",
              lowLabel: "Low",
              highLabel: "High",
            },
          },
        },
        {
          id: "regression",
          title: "Regression",
          config: {
            preset: "regression",
            data: {
              points: [[10, 8], [20, 18], [30, 28], [40, 35], [50, 50], [60, 55], [70, 72]],
              names: ["Data", "Trend"],
            },
          },
        },
        {
          id: "scatter-matrix",
          title: "Scatter Matrix",
          config: {
            preset: "scatter-matrix",
            data: {
              points: [[1, 2, 3], [2, 4, 5], [3, 3, 4], [4, 6, 7], [5, 5, 6], [6, 8, 9]],
              dimensions: ["A", "B", "C"],
              pairs: [[0, 1], [0, 2], [1, 2]],
            },
          },
        },
        {
          id: "correlation-matrix",
          title: "Correlation Matrix",
          config: {
            preset: "correlation-matrix",
            data: {
              dimensions: ["A", "B", "C", "D"],
              matrix: [
                [1, 0.6, 0.2, -0.1],
                [0.6, 1, 0.4, 0.1],
                [0.2, 0.4, 1, 0.7],
                [-0.1, 0.1, 0.7, 1],
              ],
            },
          },
        },
        {
          id: "treemap",
          title: "Treemap",
          config: {
            preset: "treemap",
            data: {
              tree: [
                { name: "A", value: 40, children: [{ name: "A1", value: 20 }, { name: "A2", value: 20 }] },
                { name: "B", value: 30 },
                { name: "C", value: 20 },
              ],
            },
          },
        },
        {
          id: "sankey",
          title: "Sankey",
          config: {
            preset: "sankey",
            data: {
              nodes: ["Source", "Mid A", "Mid B", "End"],
              links: [
                { source: "Source", target: "Mid A", value: 5 },
                { source: "Source", target: "Mid B", value: 3 },
                { source: "Mid A", target: "End", value: 5 },
                { source: "Mid B", target: "End", value: 3 },
              ],
            },
          },
        },
        {
          id: "funnel",
          title: "Funnel",
          config: {
            preset: "funnel",
            data: {
              steps: [
                { name: "Visit", value: 100 },
                { name: "Signup", value: 60 },
                { name: "Trial", value: 35 },
                { name: "Paid", value: 18 },
              ],
            },
          },
        },
        {
          id: "radar",
          title: "Radar",
          config: {
            preset: "radar",
            data: {
              indicators: ["Speed", "Power", "Defense", "Skill", "HP"],
              series: [
                { name: "A", values: [80, 70, 60, 90, 75] },
                { name: "B", values: [60, 85, 75, 65, 80] },
              ],
            },
          },
        },
        {
          id: "gauge",
          title: "Gauge",
          config: {
            preset: "gauge",
            data: { value: 72, name: "Score" },
          },
        },
        {
          id: "map-argentina",
          title: "Argentina Map",
          config: {
            preset: "map-argentina",
            data: {
              regions: [
                { name: "Buenos Aires", value: 100 },
                { name: "Córdoba", value: 78 },
                { name: "Santa Fe", value: 74 },
                { name: "Mendoza", value: 55 },
                { name: "Tucumán", value: 48 },
                { name: "Entre Ríos", value: 42 },
                { name: "Salta", value: 40 },
                { name: "Misiones", value: 38 },
                { name: "Chaco", value: 36 },
                { name: "Corrientes", value: 35 },
                { name: "Santiago del Estero", value: 34 },
                { name: "San Juan", value: 30 },
                { name: "Jujuy", value: 28 },
                { name: "Río Negro", value: 27 },
                { name: "Neuquén", value: 25 },
                { name: "Formosa", value: 20 },
                { name: "Chubut", value: 22 },
                { name: "San Luis", value: 19 },
                { name: "Catamarca", value: 14 },
                { name: "La Rioja", value: 13 },
                { name: "La Pampa", value: 13 },
                { name: "Santa Cruz", value: 10 },
                { name: "Tierra del Fuego", value: 8 },
              ],
            },
          },
        },
        {
          id: "line-colors",
          title: "Line (theme colors)",
          config: {
            preset: "line",
            data: {
              labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
              series: [
                { name: "Sales", data: [820, 932, 901, 934, 1290, 1330, 1320] },
                { name: "Leads", data: [620, 732, 701, 734, 1090, 1130, 1120] },
              ],
            },
            colors: { chart1: "#e11d48", chart2: "#0284c7" },
            title: "Weekly performance",
            description: "colors override the chart tokens for both series.",
            legend: true,
            expand: true,
          },
        },
        {
          id: "bar-labels",
          title: "Bar (labels & bar width)",
          config: {
            preset: "bar",
            data: {
              labels: ["Q1", "Q2", "Q3", "Q4"],
              series: [{ name: "Revenue", data: [42, 58, 71, 64] }],
            },
            title: "Quarterly revenue",
            description: "labels: true, barWidth: 28, legend and expand.",
            legend: true,
            expand: true,
            labels: true,
            barWidth: 28,
          },
        },
        {
          id: "pie-labels",
          title: "Pie (labels)",
          config: {
            preset: "pie",
            data: {
              items: [
                { name: "Direct", value: 45 },
                { name: "Search", value: 30 },
                { name: "Social", value: 15 },
                { name: "Referral", value: 10 },
              ],
              seriesName: "Traffic",
              valueLabel: "Visits",
              shareLabel: "Share",
            },
            title: "Traffic sources",
            description: "labels: true renders names and percentages.",
            legend: true,
            expand: true,
            labels: true,
          },
        },
        {
          id: "bar-stacked-palette",
          title: "Stacked Bar (palette)",
          config: {
            preset: "bar-stacked",
            data: {
              labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
              series: [
                { name: "Direct", data: [30, 40, 35, 50, 49] },
                { name: "Search", data: [20, 22, 21, 24, 20] },
                { name: "Social", data: [12, 18, 15, 16, 14] },
              ],
            },
            title: "Acquisition channels",
            description: "palette replaces the categorical palette.",
            legend: true,
            expand: true,
            palette: ["#e11d48", "#0284c7", "#16a34a"],
          },
        },
        {
          id: "controls-modal",
          title: "Controls (expanded modal)",
          config: {
            preset: "bar",
            data: layoutBarData,
            title: "Quarterly revenue",
            description: "Open the expanded view to use the controls.",
            expand: true,
            controls: exampleControls,
          },
        },
        {
          id: "option-custom",
          title: "Custom ECharts option",
          config: {
            option: {
              grid: { top: 16, left: 8, right: 8, bottom: 8, containLabel: true },
              tooltip: { trigger: "axis" },
              xAxis: { type: "category", data: ["Q1", "Q2", "Q3", "Q4"] },
              yAxis: { type: "value" },
              series: [{
                name: "Orders",
                type: "bar",
                data: [120, 180, 150, 210],
                barMaxWidth: 28,
                itemStyle: { color: "#16a34a", borderRadius: [2, 2, 0, 0] },
              }],
            },
          },
        },
      ];
      for (const item of chartCases) {
        seen.clear();
        addCase(item.title, null, {}, item.kind ?? "example", { frameworkClass: null });
        const c = cases[cases.length - 1];
        c.id = item.id;
        const config = item.config;
        const configJson = JSON.stringify(config);
        const html = `<div data-chart='${configJson.replace(/'/g, "&#39;")}'></div>`;
        const code = `${html}\n\n<script>\n  import { Chart } from "@nnavales/ui";\n  Chart.init(document);\n</script>`;
        const configLines = JSON.stringify(config, null, 2).split("\n").map((line, idx) => idx === 0 ? line : "  " + line).join("\n");
        const reactLines = [
          'import { Chart } from "@nnavales/ui/react";',
          '',
          '<Chart',
          `  config={${configLines}}`,
          '/>',
        ].join("\n");
        const svelteLines = [
          '<script>',
          '  import { Chart } from "@nnavales/ui/svelte";',
          '</script>',
          '',
          '<Chart',
          `  config={${configLines}}`,
          '/>',
        ].join("\n");
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { config };
        c.svelte.props = { config };
        c.react.code = reactLines;
        c.svelte.code = svelteLines;
      }
    }
    if (name === "CodeBlock") {
      cases.length = 0;
      seen.clear();
      const codeTs = `type User = {\n  id: string;\n  name: string;\n};\n\nexport function greet(user: User) {\n  return \`Hello, \${user.name}\`;\n}`;
      const codeBash = `npm install @nnavales/ui\nnpm run dev`;
      const codeJson = `{\n  "name": "@nnavales/ui",\n  "version": "1.0.0",\n  "private": true\n}`;
      const items = [
        { title: "CodeBlock", kind: "base", lang: "ts", filename: "greet.ts", codeText: codeTs, lineNumbers: false, highlight: "", collapsed: "", header: true, copy: true },
        { title: "Line numbers", kind: "example", lang: "ts", filename: "greet.ts", codeText: codeTs, lineNumbers: true, highlight: "", collapsed: "", header: true, copy: true },
        { title: "Highlighted lines", kind: "example", lang: "ts", filename: "greet.ts", codeText: codeTs, lineNumbers: true, highlight: "2-4", collapsed: "", header: true, copy: true },
        { title: "No header", kind: "example", lang: "ts", filename: "", codeText: codeTs, lineNumbers: false, highlight: "", collapsed: "", header: false, copy: false },

        { title: "No copy", kind: "example", lang: "bash", filename: "terminal", codeText: codeBash, lineNumbers: false, highlight: "", collapsed: "", header: true, copy: false },
        { title: "Bash", kind: "example", lang: "bash", filename: "terminal", codeText: codeBash, lineNumbers: false, highlight: "", collapsed: "", header: true, copy: true },
        { title: "JSON", kind: "example", lang: "json", filename: "package.json", codeText: codeJson, lineNumbers: false, highlight: "", collapsed: "", header: true, copy: true },
        { title: "Collapsed", kind: "example", lang: "ts", filename: "long.ts", codeText: codeTs + "\n\n" + codeTs + "\n\n" + codeTs, lineNumbers: true, highlight: "", collapsed: "120px", header: true, copy: true },
      ];
      for (const item of items) {
        seen.clear();
        addCase(item.title, null, {}, item.kind, { frameworkClass: null });
        const c = cases[cases.length - 1];
        const esc = (s) => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
        const cls = ["code-block", item.lineNumbers ? "line-numbers" : "", (!item.header ? "no-header" : "")].filter(Boolean).join(" ");
        const style = item.collapsed ? ` style="--code-block-collapsed-height:${item.collapsed}"` : "";
        const dataLine = item.highlight ? ` data-line="${item.highlight}"` : "";
        let header = "";
        if (item.header) {
          header = `\n  <div class="code-block-header">\n    ${item.filename ? `<span class="code-block-filename">${esc(item.filename)}</span>` : "<span></span>"}\n    ${item.copy ? `<button type="button" class="code-block-copy" aria-label="Copy code"></button>` : ""}
  </div>`;
        } else if (item.copy) {
          header = `\n  <button type="button" class="code-block-copy" aria-label="Copy code"></button>`;
        }
        const hl = item.highlight ? `\n    <div class="line-highlight"${dataLine}></div>` : "";
        const html = `<div class="${cls}"${style}>${header}
  <pre class="code-block-content"><code class="language-${item.lang}">${esc(item.codeText)}</code>${hl}
  </pre>
</div>`;
        const react = `import { CodeBlock } from "@nnavales/ui/react";\n\n<CodeBlock${item.filename ? ` filename=\"${item.filename}\"` : ""} language=\"${item.lang}\"${item.lineNumbers ? " lineNumbers" : ""}${item.highlight ? ` highlight=\"${item.highlight}\"` : ""}${item.collapsed ? ` collapsedHeight={120}` : ""}${item.header === false ? " header={false}" : ""}${item.copy === false ? " copy={false}" : ""} code={\`${item.codeText.replace(/`/g, "\\`")}\`} />`;
        const svelte = `<script>\n  import { CodeBlock } from "@nnavales/ui/svelte";\n</script>\n\n<CodeBlock${item.filename ? ` filename=\"${item.filename}\"` : ""} language=\"${item.lang}\"${item.lineNumbers ? " lineNumbers" : ""}${item.highlight ? ` highlight=\"${item.highlight}\"` : ""}${item.collapsed ? ` collapsedHeight=\"120px\"` : ""}${item.header === false ? " header={false}" : ""}${item.copy === false ? " copy={false}" : ""} code={\`${item.codeText.replace(/`/g, "\\`")}\`} />`;
        c.vanilla = { html, code: html };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { code: item.codeText, language: item.lang, ...(item.filename ? { filename: item.filename } : {}), ...(item.lineNumbers ? { lineNumbers: true } : {}), ...(item.highlight ? { highlight: item.highlight } : {}), ...(item.collapsed ? { collapsedHeight: 120 } : {}), ...(item.header === false ? { header: false } : {}), ...(item.copy === false ? { copy: false } : {}) };
        c.svelte.props = { code: item.codeText, language: item.lang, ...(item.filename ? { filename: item.filename } : {}), ...(item.lineNumbers ? { lineNumbers: true } : {}), ...(item.highlight ? { highlight: item.highlight } : {}), ...(item.collapsed ? { collapsedHeight: "120px" } : {}), ...(item.header === false ? { header: false } : {}), ...(item.copy === false ? { copy: false } : {}) };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "DatePicker") {
      cases.length = 0;
      seen.clear();
      addCase("DatePicker", null, {}, "base", { frameworkClass: null });
      addCase("Range", null, { mode: "range" }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const range = c.title === "Range";
        const modeAttr = range ? ' data-mode="range"' : '';
        const html = `<div class="date-picker popover"${modeAttr} data-format="PP">
  <button class="btn date-picker-trigger" type="button" aria-expanded="false">
    <span class="date-picker-value">${range ? "Pick a date range" : "Pick a date"}</span>
  </button>
  <div class="popover-content date-picker-content">
    <div class="date-picker-layout">
      <div class="date-picker-main"><div class="calendar-basic date-picker-calendar"></div></div>
    </div>
  </div>
</div>`;
        const code = html;
        const react = `import { DatePicker } from "@nnavales/ui/react";

<DatePicker format="PP"${range ? ' mode="range"' : ""} />`;
        const svelte = `<script>
  import { DatePicker } from "@nnavales/ui/svelte";
</script>

<DatePicker format="PP"${range ? ' mode="range"' : ""} />`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = range ? { format: "PP", mode: "range" } : { format: "PP" };
        c.svelte.props = range ? { format: "PP", mode: "range" } : { format: "PP" };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Command") {
      cases.length = 0;
      seen.clear();
      addCase("Command", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const items = [
          { value: "calendar", label: "Calendar" },
          { value: "search", label: "Search" },
          { value: "settings", label: "Settings" },
        ];
        const html = `<div class="command">
  <div class="command-search">
    <input class="input command-input" type="search" placeholder="Type a command..." />
  </div>
  <div class="command-list">
    <div class="command-item" data-value="calendar">Calendar</div>
    <div class="command-item" data-value="search">Search</div>
    <div class="command-item" data-value="settings">Settings</div>
    <div class="command-empty" hidden>No results found.</div>
  </div>
</div>`;
        const code = html;
        const react = `import { Command } from "@nnavales/ui/react";

<Command
  placeholder="Type a command..."
  items={[
    { value: "calendar", label: "Calendar" },
    { value: "search", label: "Search" },
    { value: "settings", label: "Settings" },
  ]}
/>`;
        const svelte = `<script>
  import { Command } from "@nnavales/ui/svelte";
</script>

<Command
  placeholder="Type a command..."
  items={[
    { value: "calendar", label: "Calendar" },
    { value: "search", label: "Search" },
    { value: "settings", label: "Settings" },
  ]}
/>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { placeholder: "Type a command...", items };
        c.svelte.props = { placeholder: "Type a command...", items };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "ContextMenu") {
      cases.length = 0;
      seen.clear();
      addCase("ContextMenu", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<div class="context-menu">
  <div class="context-menu-trigger" style="padding:var(--spacing-8);border:1px dashed var(--border);border-radius:var(--radius);text-align:center;color:var(--muted-foreground);">Right click here</div>
  <div class="context-menu-content">
    <button type="button" class="context-menu-item" data-value="edit">Edit <span class="context-menu-shortcut">⌘E</span></button>
    <button type="button" class="context-menu-item" data-value="duplicate">Duplicate</button>
    <div class="context-menu-separator"></div>
    <button type="button" class="context-menu-item context-menu-item-destructive" data-value="delete">Delete</button>
  </div>
</div>`;
        const code = html;
        const react = `import { ContextMenu, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut } from "@nnavales/ui/react";

<ContextMenu trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
  <ContextMenuItem value="edit">Edit <ContextMenuShortcut>⌘E</ContextMenuShortcut></ContextMenuItem>
  <ContextMenuItem value="duplicate">Duplicate</ContextMenuItem>
  <ContextMenuSeparator />
  <ContextMenuItem destructive value="delete">Delete</ContextMenuItem>
</ContextMenu>`;
        const svelte = `<script>
  import { ContextMenu, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut } from "@nnavales/ui/svelte";
</script>

<ContextMenu>
  {#snippet trigger()}<div style="padding:var(--spacing-8);border:1px dashed var(--border);border-radius:var(--radius);text-align:center;color:var(--muted-foreground);">Right click here</div>{/snippet}
  <ContextMenuItem value="edit">Edit <ContextMenuShortcut>⌘E</ContextMenuShortcut></ContextMenuItem>
  <ContextMenuItem value="duplicate">Duplicate</ContextMenuItem>
  <ContextMenuSeparator />
  <ContextMenuItem destructive value="delete">Delete</ContextMenuItem>
</ContextMenu>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "DropdownMenu") {
      cases.length = 0;
      seen.clear();
      addCase("DropdownMenu", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<div class="dropdown-menu">
  <button type="button" class="btn btn-secondary dropdown-menu-trigger">Open menu</button>
  <div class="dropdown-menu-content">
    <div class="dropdown-menu-label">Actions</div>
    <button type="button" class="dropdown-menu-item" data-value="edit">Edit <span class="dropdown-menu-shortcut">⌘E</span></button>
    <button type="button" class="dropdown-menu-item" data-value="duplicate">Duplicate</button>
    <div class="dropdown-menu-separator"></div>
    <button type="button" class="dropdown-menu-item dropdown-menu-item-destructive" data-value="delete">Delete</button>
  </div>
</div>`;
        const code = html;
        const react = `import { DropdownMenu, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, Button } from "@nnavales/ui/react";

<DropdownMenu trigger={<Button variant="secondary">Open menu</Button>}>
  <DropdownMenuLabel>Actions</DropdownMenuLabel>
  <DropdownMenuItem value="edit">Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut></DropdownMenuItem>
  <DropdownMenuItem value="duplicate">Duplicate</DropdownMenuItem>
  <DropdownMenuSeparator />
  <DropdownMenuItem destructive value="delete">Delete</DropdownMenuItem>
</DropdownMenu>`;
        const svelte = `<script>
  import { DropdownMenu, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, Button } from "@nnavales/ui/svelte";
</script>

<DropdownMenu>
  {#snippet trigger()}<Button variant="secondary">Open menu</Button>{/snippet}
  <DropdownMenuLabel>Actions</DropdownMenuLabel>
  <DropdownMenuItem value="edit">Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut></DropdownMenuItem>
  <DropdownMenuItem value="duplicate">Duplicate</DropdownMenuItem>
  <DropdownMenuSeparator />
  <DropdownMenuItem destructive value="delete">Delete</DropdownMenuItem>
</DropdownMenu>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "HoverCard") {
      cases.length = 0;
      seen.clear();
      addCase("HoverCard", null, {}, "base", { frameworkClass: null });
      addCase("Top", null, { side: "top" }, "variant", { frameworkClass: null });
      addCase("Right", null, { side: "right" }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const side = c.title === "Top" ? "top" : c.title === "Right" ? "right" : "bottom";
        const sideAttr = side !== "bottom" ? ` data-side="${side}"` : "";
        const html = `<div class="hover-card"${sideAttr}>
  <a class="link" href="#">@nahuel</a>
  <div class="hover-card-content">
    <strong>Nahuel</strong>
    <p class="muted">Building UI components.</p>
  </div>
</div>`;
        const code = html;
        const sideProp = side !== "bottom" ? ` side="${side}"` : "";
        const react = `import { HoverCard } from "@nnavales/ui/react";

<HoverCard${sideProp}
  trigger={<a className="link" href="#">@nahuel</a>}
  content={<><strong>Nahuel</strong><p className="muted">Building UI components.</p></>}
/>`;
        const svelte = `<script>
  import { HoverCard } from "@nnavales/ui/svelte";
</script>

<HoverCard${sideProp}>
  {#snippet trigger()}<a class="link" href="#">@nahuel</a>{/snippet}
  {#snippet content()}<strong>Nahuel</strong><p class="muted">Building UI components.</p>{/snippet}
</HoverCard>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = side !== "bottom" ? { side } : {};
        c.svelte.props = side !== "bottom" ? { side } : {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Tooltip") {
      cases.length = 0;
      seen.clear();
      addCase("Tooltip", null, {}, "base", { frameworkClass: null });
      addCase("Bottom", null, { side: "bottom" }, "variant", { frameworkClass: null });
      addCase("Right", null, { side: "right" }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const side = c.title === "Bottom" ? "bottom" : c.title === "Right" ? "right" : "top";
        const sideAttr = side !== "top" ? ` data-side="${side}"` : "";
        const html = `<div class="tooltip"${sideAttr}>
  <button type="button" class="btn btn-secondary">Hover me</button>
  <div class="tooltip-content">Tooltip content</div>
</div>`;
        const code = html;
        const react = `import { Tooltip, Button } from "@nnavales/ui/react";

<Tooltip${side !== "top" ? ` side="${side}"` : ""}
  trigger={<Button variant="secondary">Hover me</Button>}
  content="Tooltip content"
/>`;
        const svelte = `<script>
  import { Tooltip, Button } from "@nnavales/ui/svelte";
</script>

<Tooltip${side !== "top" ? ` side="${side}"` : ""}>
  {#snippet trigger()}<Button variant="secondary">Hover me</Button>{/snippet}
  {#snippet content()}Tooltip content{/snippet}
</Tooltip>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = side !== "top" ? { side } : {};
        c.svelte.props = side !== "top" ? { side } : {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Popover") {
      cases.length = 0;
      seen.clear();
      addCase("Popover", null, {}, "base", { frameworkClass: null });
      addCase("Top", null, { side: "top" }, "variant", { frameworkClass: null });
      addCase("Right", null, { side: "right" }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const side = c.title === "Top" ? "top" : c.title === "Right" ? "right" : "bottom";
        const sideAttr = side !== "bottom" ? ` data-side="${side}"` : "";
        const html = `<div class="popover"${sideAttr}>
  <button type="button" class="btn btn-secondary">Open popover</button>
  <div class="popover-content">Popover content.</div>
</div>`;
        const code = html;
        const sideProp = side !== "bottom" ? ` side="${side}"` : "";
        const react = `import { Popover, Button } from "@nnavales/ui/react";

<Popover${sideProp}
  trigger={<Button variant="secondary">Open popover</Button>}
  content="Popover content."
/>`;
        const svelte = `<script>
  import { Popover, Button } from "@nnavales/ui/svelte";
</script>

<Popover${sideProp}>
  {#snippet trigger()}<Button variant="secondary">Open popover</Button>{/snippet}
  {#snippet content()}Popover content.{/snippet}
</Popover>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = side !== "bottom" ? { side } : {};
        c.svelte.props = side !== "bottom" ? { side } : {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Header") {
      cases.length = 0;
      seen.clear();
      addCase("Header", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<header class="header">
  <div class="header-inner">
    <div class="header-start">
      <a class="header-logo" href="#" aria-label="Home"><span class="header-logo-mark"></span></a>
    </div>
    <div class="header-center">
      <nav class="header-nav" aria-label="Primary">
        <a class="header-link" href="#">Products</a>
        <a class="header-link" href="#">Solutions</a>
        <a class="header-link" href="#">Pricing</a>
      </nav>
      <span class="header-separator" aria-hidden="true"></span>
      <nav class="header-nav" aria-label="Secondary">
        <a class="header-link header-link-external" href="#">GitHub
          <svg class="header-link-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
        </a>
        <a class="header-link header-link-external" href="#">Contact
          <svg class="header-link-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
        </a>
      </nav>
    </div>
    <div class="header-end">
      <button class="header-icon-btn" type="button" aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>
</header>`;
        const react = `import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/react";

<Header
  start={<HeaderLogo href="/" aria-label="Home" />}
  end={
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </HeaderIconButton>
  }
>
  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#">Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>
</Header>`;
        const svelte = `<script>
  import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/svelte";
</script>

<Header>
  {#snippet start()}
    <HeaderLogo href="/" aria-label="Home" />
  {/snippet}

  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#">Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>

  {#snippet end()}
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </HeaderIconButton>
  {/snippet}
</Header>`;
        c.vanilla = { html, code: html };
        c.react = { component: "Header", props: {}, children: null, code: react };
        c.svelte = { component: "Header", props: {}, children: null, code: svelte };
      }
    }
    if (name === "NavigationMenu") {
      cases.length = 0;
      seen.clear();
      addCase("NavigationMenu", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<nav class="navigation-menu" style="min-height:calc(var(--u) * 28);align-items:flex-start;"><ul class="navigation-menu-list"><li class="navigation-menu-item"><button type="button" class="navigation-menu-trigger">Getting started</button><div class="navigation-menu-content" hidden><a class="navigation-menu-link" href="#">Introduction</a><a class="navigation-menu-link" href="#">Installation</a></div></li><li class="navigation-menu-item"><button type="button" class="navigation-menu-trigger">Components</button><div class="navigation-menu-content" hidden><a class="navigation-menu-link" href="#">Button</a><a class="navigation-menu-link" href="#">Dialog</a></div></li><li class="navigation-menu-item"><a class="navigation-menu-link" href="#">Docs</a></li></ul></nav>`;
        const code = `<nav class="navigation-menu">
  <ul class="navigation-menu-list">
    <li class="navigation-menu-item">
      <button type="button" class="navigation-menu-trigger">Getting started</button>
      <div class="navigation-menu-content" hidden>
        <a class="navigation-menu-link" href="#">Introduction</a>
        <a class="navigation-menu-link" href="#">Installation</a>
      </div>
    </li>
    <li class="navigation-menu-item">
      <button type="button" class="navigation-menu-trigger">Components</button>
      <div class="navigation-menu-content" hidden>
        <a class="navigation-menu-link" href="#">Button</a>
        <a class="navigation-menu-link" href="#">Dialog</a>
      </div>
    </li>
    <li class="navigation-menu-item">
      <a class="navigation-menu-link" href="#">Docs</a>
    </li>
  </ul>
</nav>`;
        const react = `import { NavigationMenu, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@nnavales/ui/react";

<NavigationMenu>
  <ul className="navigation-menu-list">
    <NavigationMenuItem>
      <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="#">Introduction</NavigationMenuLink>
        <NavigationMenuLink href="#">Installation</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Components</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="#">Button</NavigationMenuLink>
        <NavigationMenuLink href="#">Dialog</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <li className="navigation-menu-item">
      <NavigationMenuLink href="#">Docs</NavigationMenuLink>
    </li>
  </ul>
</NavigationMenu>`;
        const svelte = `<script>
  import { NavigationMenu, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@nnavales/ui/svelte";
</script>

<NavigationMenu>
  <ul class="navigation-menu-list">
    <NavigationMenuItem>
      <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="#">Introduction</NavigationMenuLink>
        <NavigationMenuLink href="#">Installation</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Components</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="#">Button</NavigationMenuLink>
        <NavigationMenuLink href="#">Dialog</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <li class="navigation-menu-item">
      <NavigationMenuLink href="#">Docs</NavigationMenuLink>
    </li>
  </ul>
</NavigationMenu>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Sidebar") {
      cases.length = 0;
      seen.clear();
      addCase("Sidebar", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        const html = `<aside class="sidebar" style="position:static;height:auto;min-height:calc(var(--u) * 40);"><div class="sidebar-header"><span class="sidebar-title">Docs</span></div><div class="sidebar-actions"><a class="sidebar-link" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 22V12h6v10"></path></svg><span>Home</span></a><a class="sidebar-link" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg><span>Docs</span></a></div><nav class="sidebar-nav"><div class="sidebar-group" data-open><button type="button" class="sidebar-group-label" aria-expanded="true"><span class="sidebar-group-label-text">Getting started</span></button><div class="sidebar-group-content"><a class="sidebar-link" href="#" aria-current="page">Introduction</a><a class="sidebar-link" href="#">Installation</a></div></div><div class="sidebar-group"><button type="button" class="sidebar-group-label" aria-expanded="false"><span class="sidebar-group-label-text">Components</span></button><div class="sidebar-group-content"><a class="sidebar-link" href="#">Button</a><a class="sidebar-link" href="#">Card</a></div></div></nav><div class="sidebar-footer"><span class="muted">v1.0</span></div></aside>`;
        const code = `<aside class="sidebar">
  <div class="sidebar-header">
    <span class="sidebar-title">Docs</span>
  </div>
  <div class="sidebar-actions">
    <a class="sidebar-link" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 22V12h6v10"></path></svg><span>Home</span></a>
    <a class="sidebar-link" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg><span>Docs</span></a>
  </div>
  <nav class="sidebar-nav">
    <div class="sidebar-group">
      <button type="button" class="sidebar-group-label" aria-expanded="true">
        <span class="sidebar-group-label-text">Getting started</span>
      </button>
      <div class="sidebar-group-content">
        <a class="sidebar-link" href="#" aria-current="page">Introduction</a>
        <a class="sidebar-link" href="#">Installation</a>
      </div>
    </div>
  </nav>
  <div class="sidebar-footer"><span class="muted">v1.0</span></div>
</aside>`;
        const react = `import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/react";

<Sidebar title="Docs" footer={<span className="muted">v1.0</span>}>
  <div className="sidebar-actions">
    <SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg><span>Home</span></SidebarLink>
    <SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg><span>Docs</span></SidebarLink>
  </div>
  <SidebarGroup label="Getting started" defaultExpanded>
    <SidebarLink href="#" current>Introduction</SidebarLink>
    <SidebarLink href="#">Installation</SidebarLink>
  </SidebarGroup>
  <SidebarGroup label="Components">
    <SidebarLink href="#">Button</SidebarLink>
    <SidebarLink href="#">Card</SidebarLink>
  </SidebarGroup>
</Sidebar>`;
        const svelte = `<script>
  import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/svelte";
</script>

<Sidebar title="Docs">
  <div class="sidebar-actions">
    <SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 22V12h6v10"></path></svg><span>Home</span></SidebarLink>
    <SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg><span>Docs</span></SidebarLink>
  </div>
  <SidebarGroup label="Getting started" defaultExpanded>
    <SidebarLink href="#" current>Introduction</SidebarLink>
    <SidebarLink href="#">Installation</SidebarLink>
  </SidebarGroup>
  <SidebarGroup label="Components">
    <SidebarLink href="#">Button</SidebarLink>
    <SidebarLink href="#">Card</SidebarLink>
  </SidebarGroup>
  {#snippet footer()}<span class="muted">v1.0</span>{/snippet}
</Sidebar>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Pagination") {
      cases.length = 0;
      seen.clear();
      addCase("Pagination", null, { __case: "base" }, "base", { frameworkClass: null });
      addCase("simple", null, { __case: "simple" }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const simple = c.title === "simple";
        const html = simple
          ? `<nav class="pagination" aria-label="Pagination"><ol class="pagination-content"><li class="pagination-item"><button type="button" class="pagination-previous" aria-label="Previous"></button></li><li class="pagination-item"><button type="button" class="pagination-next" aria-label="Next"></button></li></ol></nav>`
          : `<nav class="pagination" aria-label="Pagination"><ol class="pagination-content"><li class="pagination-item"><button type="button" class="pagination-previous" aria-label="Previous"></button></li><li class="pagination-item"><a class="pagination-link" href="#">1</a></li><li class="pagination-item"><a class="pagination-link" href="#" aria-current="page">2</a></li><li class="pagination-item"><span class="pagination-ellipsis" aria-hidden="true">…</span></li><li class="pagination-item"><a class="pagination-link" href="#">9</a></li><li class="pagination-item"><button type="button" class="pagination-next" aria-label="Next"></button></li></ol></nav>`;
        const code = simple
          ? `<nav class="pagination" aria-label="Pagination">\n  <ol class="pagination-content">\n    <li class="pagination-item"><button type="button" class="pagination-previous" aria-label="Previous"></button></li>\n    <li class="pagination-item"><button type="button" class="pagination-next" aria-label="Next"></button></li>\n  </ol>\n</nav>`
          : `<nav class="pagination" aria-label="Pagination">\n  <ol class="pagination-content">\n    <li class="pagination-item"><button type="button" class="pagination-previous" aria-label="Previous"></button></li>\n    <li class="pagination-item"><a class="pagination-link" href="#">1</a></li>\n    <li class="pagination-item"><a class="pagination-link" href="#" aria-current="page">2</a></li>\n    <li class="pagination-item"><span class="pagination-ellipsis" aria-hidden="true">…</span></li>\n    <li class="pagination-item"><a class="pagination-link" href="#">9</a></li>\n    <li class="pagination-item"><button type="button" class="pagination-next" aria-label="Next"></button></li>\n  </ol>\n</nav>`;
        const react = simple
          ? `import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext } from "@nnavales/ui/react";

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious /></PaginationItem>
    <PaginationItem><PaginationNext /></PaginationItem>
  </PaginationContent>
</Pagination>`
          : `import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@nnavales/ui/react";

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious /></PaginationItem>
    <PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="#" current>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationLink href="#">9</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext /></PaginationItem>
  </PaginationContent>
</Pagination>`;
        const svelte = simple
          ? `<script>
  import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext } from "@nnavales/ui/svelte";
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious /></PaginationItem>
    <PaginationItem><PaginationNext /></PaginationItem>
  </PaginationContent>
</Pagination>`
          : `<script>
  import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@nnavales/ui/svelte";
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious /></PaginationItem>
    <PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="#" current>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationLink href="#">9</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext /></PaginationItem>
  </PaginationContent>
</Pagination>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { __case: c.title };
        c.svelte.props = { __case: c.title };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Breadcrumb") {
      cases.length = 0;
      seen.clear();
      addCase("Breadcrumb", null, { __case: "base" }, "base", { frameworkClass: null });
      addCase("ellipsis", null, { __case: "ellipsis" }, "content", { frameworkClass: null });
      for (const c of cases) {
        const variant = c.title === "ellipsis" ? "ellipsis" : "base";
        const html = variant === "ellipsis"
          ? `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list"><li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Home</a></li><li class="breadcrumb-separator" aria-hidden="true">/</li><li class="breadcrumb-item"><span class="breadcrumb-ellipsis" aria-hidden="true">…</span></li><li class="breadcrumb-separator" aria-hidden="true">/</li><li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Library</a></li><li class="breadcrumb-separator" aria-hidden="true">/</li><li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page"><span>Data</span></span></li></ol></nav>`
          : `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list"><li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Home</a></li><li class="breadcrumb-separator" aria-hidden="true">/</li><li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Library</a></li><li class="breadcrumb-separator" aria-hidden="true">/</li><li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page"><span>Data</span></span></li></ol></nav>`;
        const code = variant === "ellipsis"
          ? `<nav class="breadcrumb" aria-label="Breadcrumb">\n  <ol class="breadcrumb-list">\n    <li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Home</a></li>\n    <li class="breadcrumb-separator" aria-hidden="true">/</li>\n    <li class="breadcrumb-item"><span class="breadcrumb-ellipsis" aria-hidden="true">…</span></li>\n    <li class="breadcrumb-separator" aria-hidden="true">/</li>\n    <li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Library</a></li>\n    <li class="breadcrumb-separator" aria-hidden="true">/</li>\n    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page"><span>Data</span></span></li>\n  </ol>\n</nav>`
          : `<nav class="breadcrumb" aria-label="Breadcrumb">\n  <ol class="breadcrumb-list">\n    <li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Home</a></li>\n    <li class="breadcrumb-separator" aria-hidden="true">/</li>\n    <li class="breadcrumb-item"><a class="breadcrumb-link" href="#">Library</a></li>\n    <li class="breadcrumb-separator" aria-hidden="true">/</li>\n    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page"><span>Data</span></span></li>\n  </ol>\n</nav>`;
        const items = variant === "ellipsis"
          ? `[\n    { label: "Home", href: "#" },\n    { type: "ellipsis" },\n    { label: "Library", href: "#" },\n    { label: "Data", current: true },\n  ]`
          : `[\n    { label: "Home", href: "#" },\n    { label: "Library", href: "#" },\n    { label: "Data", current: true },\n  ]`;
        const react = `import { Breadcrumb } from "@nnavales/ui/react";\n\nconst items = ${items};\n\n<Breadcrumb items={items} />`;
        const svelte = `<script>\n  import { Breadcrumb } from "@nnavales/ui/svelte";\n\n  const items = ${items};\n</script>\n\n<Breadcrumb {items} />`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { items: variant === "ellipsis"
          ? [{ label: "Home", href: "#" }, { type: "ellipsis" }, { label: "Library", href: "#" }, { label: "Data", current: true }]
          : [{ label: "Home", href: "#" }, { label: "Library", href: "#" }, { label: "Data", current: true }] };
        c.svelte.props = { ...c.react.props };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Tabs") {
      cases.length = 0;
      seen.clear();
      addCase("Tabs", null, { __case: "base" }, "base", { frameworkClass: null });
      addCase("line", "tabs-line", { __case: "line" }, "variant", { frameworkClass: "tabs-line" });
      addCase("count", "tabs-line", { __case: "count" }, "content", { frameworkClass: "tabs-line" });
      addCase("sm", "tabs-line tabs-sm", { __case: "sm" }, "size", { frameworkClass: "tabs-line tabs-sm" });
      addCase("lg", "tabs-line tabs-lg", { __case: "lg" }, "size", { frameworkClass: "tabs-line tabs-lg" });
      for (const c of cases) {
        const variant = c.title === "count" ? "count" : c.title === "line" ? "line" : c.title === "sm" ? "sm" : c.title === "lg" ? "lg" : "base";
        const cls = variant === "line" || variant === "count" ? "tabs-line" : variant === "sm" ? "tabs-line tabs-sm" : variant === "lg" ? "tabs-line tabs-lg" : "";
        const rootCls = ["tabs", cls].filter(Boolean).join(" ");
        const withCount = variant === "count";
        const triggerA = withCount ? `Alpha <span class="tabs-count">12</span>` : `Alpha`;
        const triggerB = withCount ? `Beta <span class="tabs-count">3</span>` : `Beta`;
        const html = `<div class="${rootCls}"><div class="tabs-list" role="tablist" aria-label="Tabs"><button type="button" class="tabs-trigger" role="tab" data-value="alpha" aria-selected="true">${triggerA}</button><button type="button" class="tabs-trigger" role="tab" data-value="beta" aria-selected="false" tabindex="-1">${triggerB}</button><span class="tabs-indicator" aria-hidden="true"></span></div><div class="tabs-content" role="tabpanel" data-value="alpha">First panel</div><div class="tabs-content" role="tabpanel" data-value="beta" hidden>Second panel</div></div>`;
        const code = `<div class="${rootCls}">
  <div class="tabs-list" role="tablist" aria-label="Tabs">
    <button type="button" class="tabs-trigger" role="tab" data-value="alpha" aria-selected="true">${withCount ? "Alpha <span class=\"tabs-count\">12</span>" : "Alpha"}</button>
    <button type="button" class="tabs-trigger" role="tab" data-value="beta" aria-selected="false" tabindex="-1">${withCount ? "Beta <span class=\"tabs-count\">3</span>" : "Beta"}</button>
  </div>
  <div class="tabs-content" role="tabpanel" data-value="alpha">First panel</div>
  <div class="tabs-content" role="tabpanel" data-value="beta" hidden>Second panel</div>
</div>`;
        const items = withCount
          ? `[\n    { value: "alpha", label: "Alpha", count: 12, content: "First panel" },\n    { value: "beta", label: "Beta", count: 3, content: "Second panel" },\n  ]`
          : `[\n    { value: "alpha", label: "Alpha", content: "First panel" },\n    { value: "beta", label: "Beta", content: "Second panel" },\n  ]`;
        const rClass = cls ? ` className="${cls}"` : "";
        const sClass = cls ? ` class="${cls}"` : "";
        const react = `import { Tabs } from "@nnavales/ui/react";\n\nconst items = ${items};\n\n<Tabs${rClass} items={items} />`;
        const svelte = `<script>\n  import { Tabs } from "@nnavales/ui/svelte";\n\n  const items = ${items};\n</script>\n\n<Tabs${sClass} {items} />`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { className: cls || undefined, items: withCount
          ? [{ value: "alpha", label: "Alpha", count: 12, content: "First panel" }, { value: "beta", label: "Beta", count: 3, content: "Second panel" }]
          : [{ value: "alpha", label: "Alpha", content: "First panel" }, { value: "beta", label: "Beta", content: "Second panel" }] };
        c.svelte.props = { class: cls || undefined, items: c.react.props.items };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Accordion") {
      cases.length = 0;
      seen.clear();
      addCase("Accordion", null, { __case: "base" }, "base", { frameworkClass: null });
      addCase("multiple", null, { __case: "multiple" }, "state", { frameworkClass: null });
      addCase("disabled", null, { __case: "disabled" }, "state", { frameworkClass: null });
      for (const c of cases) {
        const variant = c.react.props.__case || "base";
        const itemsBase = [
          { value: "one", trigger: "Section one", content: "Content one" },
          { value: "two", trigger: "Section two", content: "Content two" },
          { value: "three", trigger: "Section three", content: "Content three" },
        ];
        const itemsDisabled = [
          { value: "one", trigger: "Section one", content: "Content one" },
          { value: "two", trigger: "Section two (disabled)", content: "Content two", disabled: true },
          { value: "three", trigger: "Section three", content: "Content three" },
        ];
        let html = "";
        let code = "";
        let react = "";
        let svelte = "";
        if (variant === "multiple") {
          html = `<div class="accordion" data-multiple><div class="accordion-item" data-value="one" data-open><button type="button" class="accordion-trigger" aria-expanded="true">Section one</button><div class="accordion-content">Content one</div></div><div class="accordion-item" data-value="two" data-open><button type="button" class="accordion-trigger" aria-expanded="true">Section two</button><div class="accordion-content">Content two</div></div><div class="accordion-item" data-value="three"><button type="button" class="accordion-trigger" aria-expanded="false">Section three</button><div class="accordion-content" hidden>Content three</div></div></div>`;
          code = `<div class="accordion" data-multiple>\n  <div class="accordion-item" data-value="one" data-open>\n    <button type="button" class="accordion-trigger" aria-expanded="true">Section one</button>\n    <div class="accordion-content">Content one</div>\n  </div>\n  <div class="accordion-item" data-value="two" data-open>\n    <button type="button" class="accordion-trigger" aria-expanded="true">Section two</button>\n    <div class="accordion-content">Content two</div>\n  </div>\n  <div class="accordion-item" data-value="three">\n    <button type="button" class="accordion-trigger" aria-expanded="false">Section three</button>\n    <div class="accordion-content" hidden>Content three</div>\n  </div>\n</div>`;
          react = `import { Accordion } from "@nnavales/ui/react";\n\nconst items = [\n  { value: "one", trigger: "Section one", content: "Content one", open: true },\n  { value: "two", trigger: "Section two", content: "Content two", open: true },\n  { value: "three", trigger: "Section three", content: "Content three" },\n];\n\n<Accordion multiple items={items} />`;
          svelte = `<script>\n  import { Accordion } from "@nnavales/ui/svelte";\n\n  const items = [\n    { value: "one", trigger: "Section one", content: "Content one", open: true },\n    { value: "two", trigger: "Section two", content: "Content two", open: true },\n    { value: "three", trigger: "Section three", content: "Content three" },\n  ];\n</script>\n\n<Accordion multiple {items} />`;
          c.react.props = { multiple: true, items: itemsBase.map((it) => ({ ...it, open: it.value === "one" || it.value === "two" })) };
          c.svelte.props = { ...c.react.props };
        } else if (variant === "disabled") {
          html = `<div class="accordion"><div class="accordion-item" data-value="one" data-open><button type="button" class="accordion-trigger" aria-expanded="true">Section one</button><div class="accordion-content">Content one</div></div><div class="accordion-item" data-value="two"><button type="button" class="accordion-trigger" aria-expanded="false" disabled>Section two (disabled)</button><div class="accordion-content" hidden>Content two</div></div><div class="accordion-item" data-value="three"><button type="button" class="accordion-trigger" aria-expanded="false">Section three</button><div class="accordion-content" hidden>Content three</div></div></div>`;
          code = `<div class="accordion">\n  <div class="accordion-item" data-value="one" data-open>\n    <button type="button" class="accordion-trigger" aria-expanded="true">Section one</button>\n    <div class="accordion-content">Content one</div>\n  </div>\n  <div class="accordion-item" data-value="two">\n    <button type="button" class="accordion-trigger" aria-expanded="false" disabled>Section two (disabled)</button>\n    <div class="accordion-content" hidden>Content two</div>\n  </div>\n  <div class="accordion-item" data-value="three">\n    <button type="button" class="accordion-trigger" aria-expanded="false">Section three</button>\n    <div class="accordion-content" hidden>Content three</div>\n  </div>\n</div>`;
          react = `import { Accordion } from "@nnavales/ui/react";\n\nconst items = [\n  { value: "one", trigger: "Section one", content: "Content one", open: true },\n  { value: "two", trigger: "Section two (disabled)", content: "Content two", disabled: true },\n  { value: "three", trigger: "Section three", content: "Content three" },\n];\n\n<Accordion items={items} />`;
          svelte = `<script>\n  import { Accordion } from "@nnavales/ui/svelte";\n\n  const items = [\n    { value: "one", trigger: "Section one", content: "Content one", open: true },\n    { value: "two", trigger: "Section two (disabled)", content: "Content two", disabled: true },\n    { value: "three", trigger: "Section three", content: "Content three" },\n  ];\n</script>\n\n<Accordion {items} />`;
          c.react.props = { items: itemsDisabled.map((it) => ({ ...it, open: it.value === "one" })) };
          c.svelte.props = { ...c.react.props };
        } else {
          html = `<div class="accordion"><div class="accordion-item" data-value="one" data-open><button type="button" class="accordion-trigger" aria-expanded="true">Section one</button><div class="accordion-content">Content one</div></div><div class="accordion-item" data-value="two"><button type="button" class="accordion-trigger" aria-expanded="false">Section two</button><div class="accordion-content" hidden>Content two</div></div><div class="accordion-item" data-value="three"><button type="button" class="accordion-trigger" aria-expanded="false">Section three</button><div class="accordion-content" hidden>Content three</div></div></div>`;
          code = `<div class="accordion">\n  <div class="accordion-item" data-value="one" data-open>\n    <button type="button" class="accordion-trigger" aria-expanded="true">Section one</button>\n    <div class="accordion-content">Content one</div>\n  </div>\n  <div class="accordion-item" data-value="two">\n    <button type="button" class="accordion-trigger" aria-expanded="false">Section two</button>\n    <div class="accordion-content" hidden>Content two</div>\n  </div>\n  <div class="accordion-item" data-value="three">\n    <button type="button" class="accordion-trigger" aria-expanded="false">Section three</button>\n    <div class="accordion-content" hidden>Content three</div>\n  </div>\n</div>`;
          react = `import { Accordion } from "@nnavales/ui/react";\n\nconst items = [\n  { value: "one", trigger: "Section one", content: "Content one", open: true },\n  { value: "two", trigger: "Section two", content: "Content two" },\n  { value: "three", trigger: "Section three", content: "Content three" },\n];\n\n<Accordion items={items} />`;
          svelte = `<script>\n  import { Accordion } from "@nnavales/ui/svelte";\n\n  const items = [\n    { value: "one", trigger: "Section one", content: "Content one", open: true },\n    { value: "two", trigger: "Section two", content: "Content two" },\n    { value: "three", trigger: "Section three", content: "Content three" },\n  ];\n</script>\n\n<Accordion {items} />`;
          c.react.props = { items: itemsBase.map((it) => ({ ...it, open: it.value === "one" })) };
          c.svelte.props = { ...c.react.props };
        }
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Attachment") {
      cases.length = 0;
      seen.clear();
      addCase("Attachment", null, { state: "done" }, "base", { frameworkClass: null });
      addCase("uploading", null, { state: "uploading" }, "state", { frameworkClass: "attachment-uploading" });
      addCase("error", null, { state: "error" }, "state", { frameworkClass: "attachment-error" });
      addCase("actions", null, { state: "done", __actions: true }, "layout", { frameworkClass: null });
      addCase("trigger", null, { state: "done", triggerLabel: "Open file", triggerHref: "#" }, "state", { frameworkClass: null });
      const fileIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>';
      for (const c of cases) {
        const p = c.react.props;
        const state = p.state || "done";
        const cls = ["attachment", `attachment-${state}`].filter(Boolean).join(" ");
        const title = state === "uploading" ? "Uploading..." : state === "error" ? "Upload failed" : "report.pdf";
        const desc = state === "uploading" ? "45%" : state === "error" ? "Try again" : "2.4 MB";
        const actions = p.__actions ? '<div class="attachment-actions"><button class="btn btn-icon" type="button" aria-label="Remove">✕</button></div>' : "";
        const trigger = p.triggerLabel ? `<a class="attachment-trigger" href="#" aria-label="Open file"></a>` : "";
        const html = `<div class="${cls}"><span class="attachment-media"><span>${fileIcon}</span></span><div class="attachment-content"><span class="attachment-title">${title}</span><span class="attachment-description">${desc}</span></div>${actions}${trigger}</div>`;
        const code = `<div class="${cls}">\n  <span class="attachment-media"><span>${fileIcon}</span></span>\n  <div class="attachment-content">\n    <span class="attachment-title">${title}</span>\n    <span class="attachment-description">${desc}</span>\n  </div>${actions ? `\n  <div class="attachment-actions">\n    <button class="btn btn-icon" type="button" aria-label="Remove">✕</button>\n  </div>` : ""}${trigger ? `\n  <a class="attachment-trigger" href="#" aria-label="Open file"></a>` : ""}\n</div>`;
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { title, description: desc, state, icon: "__FILE__", ...(p.__actions ? { __actions: true } : {}), ...(p.triggerLabel ? { triggerLabel: "Open file", triggerHref: "#" } : {}) };
        c.svelte.props = { ...c.react.props };
        const rProps = [`title="${title}"`, `description="${desc}"`, `state="${state}"`, `icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>}`, p.__actions ? `actions={<Button icon aria-label="Remove">✕</Button>}` : "", p.triggerLabel ? `triggerLabel="Open file" triggerHref="#"` : ""].filter(Boolean).join(" ");
        c.react.code = `import { Attachment${p.__actions ? ", Button" : ""} } from "@nnavales/ui/react";\n\n<Attachment ${rProps} />`;
        const sActions = p.__actions ? `\n{#snippet actions()}<Button icon aria-label="Remove">✕</Button>{/snippet}` : "";
        const sProps = [`title="${title}"`, `description="${desc}"`, `state="${state}"`, `{icon}`, p.__actions ? `{actions}` : "", p.triggerLabel ? `triggerLabel="Open file" triggerHref="#"` : ""].filter(Boolean).join(" ");
        c.svelte.code = `<script>\n  import { Attachment${p.__actions ? ", Button" : ""} } from "@nnavales/ui/svelte";\n</script>\n\n{#snippet icon()}${fileIcon}{/snippet}${sActions}\n\n<Attachment ${sProps} />`;
      }
    }
    if (name === "DataTable") {
      cases.length = 0;
      seen.clear();
      addCase("DataTable", null, { __case: "base" }, "base", { frameworkClass: null });
      addCase("numeric", null, { __case: "numeric" }, "layout", { frameworkClass: null });
      addCase("truncate", null, { __case: "truncate" }, "layout", { frameworkClass: null });
      addCase("actions", null, { __case: "actions" }, "layout", { frameworkClass: null });
      addCase("empty", null, { __case: "empty" }, "state", { frameworkClass: null });
      for (const c of cases) {
        const variant = c.react.props.__case || "base";
        const sortIcon = '<span class="data-table-sort-icon" data-icon="sort" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 11-5-5-5 5"></path><path d="m17 13-5 5-5-5"></path></svg></span>';
        let html = "";
        let code = "";
        let react = "";
        let svelte = "";
        if (variant === "truncate") {
          html = `<div class="data-table" style="--width: calc(var(--u) * 100)"><div class="data-table-scroll"><table class="table"><thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Email</th><th class="table-head">Role</th></tr></thead><tbody><tr class="table-row"><td class="table-cell">Ada Lovelace</td><td class="table-cell"><span class="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td><td class="table-cell">Administrator with a very long role name that should truncate</td></tr><tr class="table-row"><td class="table-cell">Lin</td><td class="table-cell"><span class="data-table-truncate">lin@example.com</span></td><td class="table-cell">Editor</td></tr></tbody></table></div></div>`;
          code = `<div class="data-table" style="--width: calc(var(--u) * 100)">\n  <div class="data-table-scroll">\n    <table class="table">\n      <thead>\n        <tr class="table-row"><th class="table-head">Name</th><th class="table-head">Email</th><th class="table-head">Role</th></tr>\n      </thead>\n      <tbody>\n        <tr class="table-row">\n          <td class="table-cell">Ada Lovelace</td>\n          <td class="table-cell"><span class="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td>\n          <td class="table-cell">Administrator with a very long role name that should truncate</td>\n        </tr>\n      </tbody>\n    </table>\n  </div>\n</div>`;
          react = `import { DataTable, DataTableScroll } from "@nnavales/ui/react";\n\n<DataTable style={{ ["--width" as any]: "calc(var(--u) * 100)" }}>\n  <DataTableScroll>\n    <table className="table">\n      <thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Email</th><th className="table-head">Role</th></tr></thead>\n      <tbody>\n        <tr className="table-row">\n          <td className="table-cell">Ada Lovelace</td>\n          <td className="table-cell"><span className="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td>\n          <td className="table-cell">Administrator with a very long role name that should truncate</td>\n        </tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
          svelte = `<script>\n  import { DataTable, DataTableScroll } from "@nnavales/ui/svelte";\n</script>\n\n<DataTable style="--width: calc(var(--u) * 100)">\n  <DataTableScroll>\n    <table class="table">\n      <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Email</th><th class="table-head">Role</th></tr></thead>\n      <tbody>\n        <tr class="table-row">\n          <td class="table-cell">Ada Lovelace</td>\n          <td class="table-cell"><span class="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td>\n          <td class="table-cell">Administrator with a very long role name that should truncate</td>\n        </tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
        } else if (variant === "numeric") {
          html = `<div class="data-table"><div class="data-table-scroll"><table class="table"><thead><tr class="table-row"><th class="table-head">Item</th><th class="table-head" data-numeric>Qty</th><th class="table-head" data-numeric>Price</th></tr></thead><tbody><tr class="table-row"><td class="table-cell">Apples</td><td class="table-cell" data-numeric>12</td><td class="table-cell" data-numeric>$9.00</td></tr><tr class="table-row"><td class="table-cell">Oranges</td><td class="table-cell" data-numeric>6</td><td class="table-cell" data-numeric>$4.50</td></tr></tbody></table></div></div>`;
          code = `<div class="data-table">\n  <div class="data-table-scroll">\n    <table class="table">\n      <thead>\n        <tr class="table-row">\n          <th class="table-head">Item</th>\n          <th class="table-head" data-numeric>Qty</th>\n          <th class="table-head" data-numeric>Price</th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr class="table-row"><td class="table-cell">Apples</td><td class="table-cell" data-numeric>12</td><td class="table-cell" data-numeric>$9.00</td></tr>\n        <tr class="table-row"><td class="table-cell">Oranges</td><td class="table-cell" data-numeric>6</td><td class="table-cell" data-numeric>$4.50</td></tr>\n      </tbody>\n    </table>\n  </div>\n</div>`;
          react = `import { DataTable, DataTableScroll } from "@nnavales/ui/react";\n\n<DataTable>\n  <DataTableScroll>\n    <table className="table">\n      <thead>\n        <tr className="table-row">\n          <th className="table-head">Item</th>\n          <th className="table-head" data-numeric>Qty</th>\n          <th className="table-head" data-numeric>Price</th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr className="table-row"><td className="table-cell">Apples</td><td className="table-cell" data-numeric>12</td><td className="table-cell" data-numeric>$9.00</td></tr>\n        <tr className="table-row"><td className="table-cell">Oranges</td><td className="table-cell" data-numeric>6</td><td className="table-cell" data-numeric>$4.50</td></tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
          svelte = `<script>\n  import { DataTable, DataTableScroll } from "@nnavales/ui/svelte";\n</script>\n\n<DataTable>\n  <DataTableScroll>\n    <table class="table">\n      <thead>\n        <tr class="table-row">\n          <th class="table-head">Item</th>\n          <th class="table-head" data-numeric>Qty</th>\n          <th class="table-head" data-numeric>Price</th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr class="table-row"><td class="table-cell">Apples</td><td class="table-cell" data-numeric>12</td><td class="table-cell" data-numeric>$9.00</td></tr>\n        <tr class="table-row"><td class="table-cell">Oranges</td><td class="table-cell" data-numeric>6</td><td class="table-cell" data-numeric>$4.50</td></tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
        } else if (variant === "actions") {
          html = `<div class="data-table"><div class="data-table-scroll"><table class="table"><thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th><th class="table-head" data-options aria-label="Options"></th></tr></thead><tbody><tr class="table-row" data-id="1"><td class="table-cell">Ada</td><td class="table-cell">Admin</td><td class="table-cell" data-options><div class="data-table-actions"><button class="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button><button class="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button></div></td></tr></tbody></table></div></div>`;
          code = `<div class="data-table">\n  <div class="data-table-scroll">\n    <table class="table">\n      <thead>\n        <tr class="table-row">\n          <th class="table-head">Name</th>\n          <th class="table-head">Role</th>\n          <th class="table-head" data-options aria-label="Options"></th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr class="table-row" data-id="1">\n          <td class="table-cell">Ada</td>\n          <td class="table-cell">Admin</td>\n          <td class="table-cell" data-options>\n            <div class="data-table-actions">\n              <button class="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button>\n              <button class="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button>\n            </div>\n          </td>\n        </tr>\n      </tbody>\n    </table>\n  </div>\n</div>`;
          react = `import { DataTable, DataTableScroll } from "@nnavales/ui/react";\n\n<DataTable>\n  <DataTableScroll>\n    <table className="table">\n      <thead>\n        <tr className="table-row">\n          <th className="table-head">Name</th>\n          <th className="table-head">Role</th>\n          <th className="table-head" data-options aria-label="Options" />\n        </tr>\n      </thead>\n      <tbody>\n        <tr className="table-row" data-id="1">\n          <td className="table-cell">Ada</td>\n          <td className="table-cell">Admin</td>\n          <td className="table-cell" data-options>\n            <div className="data-table-actions">\n              <button className="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button>\n              <button className="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button>\n            </div>\n          </td>\n        </tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
          svelte = `<script>\n  import { DataTable, DataTableScroll } from "@nnavales/ui/svelte";\n</script>\n\n<DataTable>\n  <DataTableScroll>\n    <table class="table">\n      <thead>\n        <tr class="table-row">\n          <th class="table-head">Name</th>\n          <th class="table-head">Role</th>\n          <th class="table-head" data-options aria-label="Options"></th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr class="table-row" data-id="1">\n          <td class="table-cell">Ada</td>\n          <td class="table-cell">Admin</td>\n          <td class="table-cell" data-options>\n            <div class="data-table-actions">\n              <button class="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button>\n              <button class="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button>\n            </div>\n          </td>\n        </tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
        } else if (variant === "empty") {
          html = `<div class="data-table"><div class="data-table-scroll"><table class="table"><thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th></tr></thead><tbody><tr class="table-row data-table-empty"><td class="table-cell" colspan="2">No results.</td></tr></tbody></table></div></div>`;
          code = `<div class="data-table">\n  <div class="data-table-scroll">\n    <table class="table">\n      <thead>\n        <tr class="table-row">\n          <th class="table-head">Name</th>\n          <th class="table-head">Role</th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr class="table-row data-table-empty">\n          <td class="table-cell" colspan="2">No results.</td>\n        </tr>\n      </tbody>\n    </table>\n  </div>\n</div>`;
          react = `import { DataTable, DataTableScroll } from "@nnavales/ui/react";\n\n<DataTable>\n  <DataTableScroll>\n    <table className="table">\n      <thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Role</th></tr></thead>\n      <tbody><tr className="table-row data-table-empty"><td className="table-cell" colSpan={2}>No results.</td></tr></tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
          svelte = `<script>\n  import { DataTable, DataTableScroll } from "@nnavales/ui/svelte";\n</script>\n\n<DataTable>\n  <DataTableScroll>\n    <table class="table">\n      <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th></tr></thead>\n      <tbody><tr class="table-row data-table-empty"><td class="table-cell" colspan="2">No results.</td></tr></tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
        } else {
          html = `<div class="data-table"><div class="data-table-scroll"><table class="table"><thead><tr class="table-row"><th class="table-head" data-check><input class="checkbox" type="checkbox" aria-label="Select all rows" /></th><th class="table-head" data-sort-key="name"><button class="data-table-sort" type="button">Name${sortIcon}</button></th><th class="table-head" data-sort-key="role"><button class="data-table-sort" type="button">Role${sortIcon}</button></th></tr></thead><tbody><tr class="table-row" data-id="1"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Ada</td><td class="table-cell">Admin</td></tr><tr class="table-row" data-id="2"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Lin</td><td class="table-cell">Editor</td></tr></tbody></table></div></div>`;
          code = `<div class="data-table">\n  <div class="data-table-scroll">\n    <table class="table">\n      <thead>\n        <tr class="table-row">\n          <th class="table-head" data-check><input class="checkbox" type="checkbox" aria-label="Select all rows" /></th>\n          <th class="table-head" data-sort-key="name"><button class="data-table-sort" type="button">Name</button></th>\n          <th class="table-head" data-sort-key="role"><button class="data-table-sort" type="button">Role</button></th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr class="table-row" data-id="1"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Ada</td><td class="table-cell">Admin</td></tr>\n        <tr class="table-row" data-id="2"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Lin</td><td class="table-cell">Editor</td></tr>\n      </tbody>\n    </table>\n  </div>\n</div>`;
          react = `import { DataTable, DataTableScroll, DataTableSortButton } from "@nnavales/ui/react";\n\n<DataTable>\n  <DataTableScroll>\n    <table className="table">\n      <thead>\n        <tr className="table-row">\n          <th className="table-head" data-check><input className="checkbox" type="checkbox" aria-label="Select all rows" /></th>\n          <th className="table-head" data-sort-key="name"><DataTableSortButton>Name</DataTableSortButton></th>\n          <th className="table-head" data-sort-key="role"><DataTableSortButton>Role</DataTableSortButton></th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr className="table-row" data-id="1"><td className="table-cell" data-check><input className="checkbox" type="checkbox" aria-label="Select row" /></td><td className="table-cell">Ada</td><td className="table-cell">Admin</td></tr>\n        <tr className="table-row" data-id="2"><td className="table-cell" data-check><input className="checkbox" type="checkbox" aria-label="Select row" /></td><td className="table-cell">Lin</td><td className="table-cell">Editor</td></tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
          svelte = `<script>\n  import { DataTable, DataTableScroll, DataTableSortButton } from "@nnavales/ui/svelte";\n</script>\n\n<DataTable>\n  <DataTableScroll>\n    <table class="table">\n      <thead>\n        <tr class="table-row">\n          <th class="table-head" data-check><input class="checkbox" type="checkbox" aria-label="Select all rows" /></th>\n          <th class="table-head" data-sort-key="name"><DataTableSortButton>Name</DataTableSortButton></th>\n          <th class="table-head" data-sort-key="role"><DataTableSortButton>Role</DataTableSortButton></th>\n        </tr>\n      </thead>\n      <tbody>\n        <tr class="table-row" data-id="1"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Ada</td><td class="table-cell">Admin</td></tr>\n        <tr class="table-row" data-id="2"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Lin</td><td class="table-cell">Editor</td></tr>\n      </tbody>\n    </table>\n  </DataTableScroll>\n</DataTable>`;
        }
        c.vanilla = { html, code };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { __case: variant };
        c.svelte.props = { __case: variant };
        c.react.code = react;
        c.svelte.code = svelte;
      }
    }
    if (name === "Table") {
      cases.length = 0;
      seen.clear();
      addCase("Table", null, { __footer: false }, "base", { frameworkClass: null });
      addCase("footer", null, { __footer: true }, "layout", { frameworkClass: null });
      for (const c of cases) {
        const hasFooter = Boolean(c.react.props.__footer);
        const html = `<table class="table">
  <thead class="table-header">
    <tr class="table-row">
      <th class="table-head" scope="col">Name</th>
      <th class="table-head" scope="col">Status</th>
      <th class="table-head" scope="col">Role</th>
    </tr>
  </thead>
  <tbody>
    <tr class="table-row"><td class="table-cell">Ada</td><td class="table-cell">Active</td><td class="table-cell">Admin</td></tr>
    <tr class="table-row"><td class="table-cell">Lin</td><td class="table-cell">Pending</td><td class="table-cell">Editor</td></tr>
  </tbody>${hasFooter ? `
  <tfoot class="table-footer">
    <tr class="table-row"><td class="table-cell" colspan="2">Total</td><td class="table-cell">2</td></tr>
  </tfoot>` : ""}
</table>`;
        c.vanilla = { html, code: html };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { __footer: hasFooter };
        c.svelte.props = { __footer: hasFooter };
        c.react.code = `import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell${hasFooter ? ", TableFooter" : ""} } from "@nnavales/ui/react";\n\n<Table>\n  <TableHeader>\n    <TableRow>\n      <TableHead>Name</TableHead>\n      <TableHead>Status</TableHead>\n      <TableHead>Role</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow><TableCell>Ada</TableCell><TableCell>Active</TableCell><TableCell>Admin</TableCell></TableRow>\n    <TableRow><TableCell>Lin</TableCell><TableCell>Pending</TableCell><TableCell>Editor</TableCell></TableRow>\n  </TableBody>${hasFooter ? "\n  <TableFooter>\n    <TableRow><TableCell colSpan={2}>Total</TableCell><TableCell>2</TableCell></TableRow>\n  </TableFooter>" : ""}\n</Table>`;
        c.svelte.code = `<script>\n  import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell${hasFooter ? ", TableFooter" : ""} } from "@nnavales/ui/svelte";\n</script>\n\n<Table>\n  <TableHeader>\n    <TableRow>\n      <TableHead>Name</TableHead>\n      <TableHead>Status</TableHead>\n      <TableHead>Role</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow><TableCell>Ada</TableCell><TableCell>Active</TableCell><TableCell>Admin</TableCell></TableRow>\n    <TableRow><TableCell>Lin</TableCell><TableCell>Pending</TableCell><TableCell>Editor</TableCell></TableRow>\n  </TableBody>${hasFooter ? "\n  <TableFooter>\n    <TableRow><TableCell colspan={2}>Total</TableCell><TableCell>2</TableCell></TableRow>\n  </TableFooter>" : ""}\n</Table>`;
      }
    }
    if (name === "Toast") {
      cases.length = 0;
      seen.clear();
      addCase("Toast", null, { type: "default" }, "base", { frameworkClass: null });
      for (const type of ["success", "info", "warning", "error", "loading"]) {
        addCase(type, null, { type }, "type", { frameworkClass: null });
      }
      for (const c of cases) {
        const type = c.react.props.type || "default";
        c.vanilla = {
          html: `<button class="btn" data-toast-type="${type}">Show toast</button>`,
          code: `import { Toast } from "@nnavales/ui";\n\nToast.show({ type: "${type}", title: "Saved" });`,
        };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { type };
        c.svelte.props = { type };
        c.react.code = `import { Button, Toast } from "@nnavales/ui/react";\n\n<Button onClick={() => Toast.show({ type: "${type}", title: "Saved" })}>\n  Show toast\n</Button>`;
        c.svelte.code = `<script>\n  import { Button, Toast } from "@nnavales/ui/svelte";\n</script>\n\n<Button onclick={() => Toast.show({ type: "${type}", title: "Saved" })}>\n  Show toast\n</Button>`;
      }
    }
    if (name === "Spinner") {
      cases.length = 0;
      seen.clear();
      addCase("Spinner", null, {}, "base", { frameworkClass: null });
      addCase("sm", null, { size: "sm" }, "size", { frameworkClass: null });
      addCase("lg", null, { size: "lg" }, "size", { frameworkClass: null });
      addCase("custom", null, { custom: true }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        const size = p.size;
        const custom = Boolean(p.custom);
        const cls = ["spinner", size === "sm" ? "spinner-sm" : size === "lg" ? "spinner-lg" : "", custom ? "spinner-custom" : ""].filter(Boolean).join(" ");
        const color = custom ? "var(--accent-cyan)" : null;
        const styleAttr = color ? ` style="color: ${color}"` : "";
        c.vanilla = { html: `<span class="${cls}" role="status"${styleAttr}></span>`, code: `<span class="${cls}" role="status"${styleAttr}></span>` };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { ...(size ? { size } : {}), ...(custom ? { custom: true, style: { color } } : {}) };
        c.svelte.props = { ...(size ? { size } : {}), ...(custom ? { custom: true, style: `color: ${color}` } : {}) };
        const extra = `${size ? ` size="${size}"` : ""}${custom ? ` custom style={{ color: "${color}" }}` : ""}`;
        const extraS = `${size ? ` size="${size}"` : ""}${custom ? ` custom style="color: ${color}"` : ""}`;
        c.react.code = `import { Spinner } from "@nnavales/ui/react";\n\n<Spinner aria-label="Loading"${extra} />`;
        c.svelte.code = `<script>\n  import { Spinner } from "@nnavales/ui/svelte";\n</script>\n\n<Spinner aria-label="Loading"${extraS} />`;
        // add aria-label in vanilla too
        c.vanilla.html = `<span class="${cls}" role="status" aria-label="Loading"${styleAttr}></span>`;
        c.vanilla.code = `<span class="${cls}" role="status" aria-label="Loading"${styleAttr}></span>`;
      }
    }
    if (name === "Skeleton") {
      cases.length = 0;
      seen.clear();
      addCase("Skeleton", null, {}, "base", { frameworkClass: null });
      addCase("circle", null, { style: { width: "calc(var(--u) * 10)", height: "calc(var(--u) * 10)", borderRadius: "var(--radius-full)" } }, "layout", { frameworkClass: null });
      addCase("block", null, { style: { width: "100%", height: "calc(var(--u) * 24)" } }, "layout", { frameworkClass: null });
      for (const c of cases) {
        const styleObj = c.react.props.style;
        const styleStr = c.title === "circle"
          ? ' style="width: calc(var(--u) * 10); height: calc(var(--u) * 10); border-radius: var(--radius-full);"'
          : c.title === "block"
          ? ' style="width: 100%; height: calc(var(--u) * 24);"'
          : "";
        c.vanilla = { html: `<span class="skeleton"${styleStr}></span>`, code: `<span class="skeleton"${styleStr}></span>` };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = styleObj ? { style: styleObj } : {};
        c.svelte.props = c.title === "circle"
          ? { style: "width: calc(var(--u) * 10); height: calc(var(--u) * 10); border-radius: var(--radius-full);" }
          : c.title === "block"
          ? { style: "width: 100%; height: calc(var(--u) * 24);" }
          : {};
        if (c.title === "Skeleton") {
          c.react.code = `import { Skeleton } from "@nnavales/ui/react";\n\n<Skeleton />`;
          c.svelte.code = `<script>\n  import { Skeleton } from "@nnavales/ui/svelte";\n</script>\n\n<Skeleton />`;
        } else if (c.title === "circle") {
          c.react.code = `import { Skeleton } from "@nnavales/ui/react";\n\n<Skeleton style={{ width: "calc(var(--u) * 10)", height: "calc(var(--u) * 10)", borderRadius: "var(--radius-full)" }} />`;
          c.svelte.code = `<script>\n  import { Skeleton } from "@nnavales/ui/svelte";\n</script>\n\n<Skeleton style="width: calc(var(--u) * 10); height: calc(var(--u) * 10); border-radius: var(--radius-full);" />`;
        } else {
          c.react.code = `import { Skeleton } from "@nnavales/ui/react";\n\n<Skeleton style={{ width: "100%", height: "calc(var(--u) * 24)" }} />`;
          c.svelte.code = `<script>\n  import { Skeleton } from "@nnavales/ui/svelte";\n</script>\n\n<Skeleton style="width: 100%; height: calc(var(--u) * 24);" />`;
        }
      }
    }
    if (name === "Progress") {
      cases.length = 0;
      seen.clear();
      addCase("Progress", null, { defaultValue: 42, label: "Storage" }, "base", { frameworkClass: null });
      addCase("no label", null, { defaultValue: 30 }, "prop", { frameworkClass: null });
      addCase("no value", null, { defaultValue: 70, label: "Upload", showValue: false }, "prop", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        const val = p.defaultValue ?? 0;
        const max = p.max ?? 100;
        const label = p.label;
        const showValue = p.showValue !== false;
        const pct = `${Math.round((val / max) * 100)}%`;
        const header = (label !== undefined || showValue)
          ? `<div class="progress-header">${label !== undefined ? `<span class="progress-label">${label}</span>` : ""}${showValue ? `<span class="progress-value">${pct}</span>` : ""}</div>`
          : "";
        c.vanilla = {
          html: `<div class="progress-wrapper">${header}<progress class="progress" value="${val}" max="${max}"></progress></div>`,
          code: `<div class="progress-wrapper">\n${label !== undefined || showValue ? `  <div class="progress-header">\n${label !== undefined ? `    <span class="progress-label">${label}</span>\n` : ""}${showValue ? `    <span class="progress-value">${pct}</span>\n` : ""}  </div>\n` : ""}  <progress class="progress" value="${val}" max="${max}"></progress>\n</div>\n\n<script>\n  import { Progress } from "@nnavales/ui";\n  Progress.init(document);\n</script>`,
        };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { defaultValue: val, ...(label !== undefined ? { label } : {}), ...(p.showValue === false ? { showValue: false } : {}) };
        c.svelte.props = { ...c.react.props };
        const extra = ` defaultValue={${val}}${label !== undefined ? ` label="${label}"` : ""}${p.showValue === false ? " showValue={false}" : ""}`;
        c.react.code = `import { Progress } from "@nnavales/ui/react";\n\n<Progress${extra} />`;
        c.svelte.code = `<script>\n  import { Progress } from "@nnavales/ui/svelte";\n</script>\n\n<Progress defaultValue={${val}}${label !== undefined ? ` label="${label}"` : ""}${p.showValue === false ? " showValue={false}" : ""} />`;
      }
    }
    if (name === "Avatar") {
      cases.length = 0;
      seen.clear();
      const img = "https://i.pravatar.cc/80?img=12";
      addCase("Avatar", null, {}, "base", { frameworkClass: null });
      addCase("image", null, { imageSrc: img, imageAlt: "User avatar" }, "prop", { frameworkClass: null });
      addCase("sm", null, { size: "sm" }, "size", { frameworkClass: null });
      addCase("lg", null, { size: "lg" }, "size", { frameworkClass: null });
      addCase("status", null, { status: true, statusColor: "var(--success)" }, "state", { frameworkClass: null });
      addCase("group", null, { __group: true }, "layout", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        if (p.__group) {
          c.vanilla = {
            html: `<span class="avatar-group"><span class="avatar">A</span><span class="avatar">B</span><span class="avatar">C</span><span class="avatar-more">+2</span></span>`,
            code: `<span class="avatar-group">\n  <span class="avatar">A</span>\n  <span class="avatar">B</span>\n  <span class="avatar">C</span>\n  <span class="avatar-more">+2</span>\n</span>`,
          };
          c.react.children = null;
          c.svelte.children = null;
          c.react.props = { __group: true };
          c.svelte.props = { __group: true };
          c.react.code = `import { Avatar, AvatarGroup, AvatarMore } from "@nnavales/ui/react";\n\n<AvatarGroup>\n  <Avatar>A</Avatar>\n  <Avatar>B</Avatar>\n  <Avatar>C</Avatar>\n  <AvatarMore>+2</AvatarMore>\n</AvatarGroup>`;
          c.svelte.code = `<script>\n  import { Avatar, AvatarGroup, AvatarMore } from "@nnavales/ui/svelte";\n</script>\n\n<AvatarGroup>\n  <Avatar>A</Avatar>\n  <Avatar>B</Avatar>\n  <Avatar>C</Avatar>\n  <AvatarMore>+2</AvatarMore>\n</AvatarGroup>`;
          continue;
        }
        const size = p.size;
        const src = p.imageSrc;
        const alt = p.imageAlt || "";
        const status = Boolean(p.status);
        const statusColor = p.statusColor;
        const cls = ["avatar", size === "sm" ? "avatar-sm" : size === "lg" ? "avatar-lg" : ""].filter(Boolean).join(" ");
        const imgHtml = src ? `<img src="${src}" alt="${alt}" />` : "NN";
        const statusHtml = status ? `<span class="avatar-status" style="color: ${statusColor}" aria-hidden="true"></span>` : "";
        c.vanilla = {
          html: `<span class="${cls}">${imgHtml}${statusHtml}</span>`,
          code: `<span class="${cls}">\n  ${src ? `<img src="${src}" alt="${alt}" />` : "NN"}${status ? `\n  <span class="avatar-status" style="color: ${statusColor}" aria-hidden="true"></span>` : ""}\n</span>`,
        };
        c.react.children = src ? null : "NN";
        c.svelte.children = src ? null : "NN";
        c.react.props = { ...(size ? { size } : {}), ...(src ? { imageSrc: src, imageAlt: alt } : {}), ...(status ? { status: true, statusColor } : {}) };
        c.svelte.props = { ...c.react.props };
        const extra = `${size ? ` size="${size}"` : ""}${src ? ` imageSrc="${src}" imageAlt="${alt}"` : ""}${status ? ` status statusColor="${statusColor}"` : ""}`;
        c.react.code = src
          ? `import { Avatar } from "@nnavales/ui/react";\n\n<Avatar${extra} />`
          : `import { Avatar } from "@nnavales/ui/react";\n\n<Avatar${extra}>NN</Avatar>`;
        c.svelte.code = src
          ? `<script>\n  import { Avatar } from "@nnavales/ui/svelte";\n</script>\n\n<Avatar${extra} />`
          : `<script>\n  import { Avatar } from "@nnavales/ui/svelte";\n</script>\n\n<Avatar${extra}>NN</Avatar>`;
      }
    }
    if (name === "Badge") {
      cases.length = 0;
      seen.clear();
      const accents = ["rose", "blue", "sky", "cyan", "green", "lilac", "yellow", "orange", "red"];
      addCase("Badge", null, {}, "base", { frameworkClass: null });
      for (const accent of accents) addCase(accent, null, { custom: true, __accent: accent }, "variant", { frameworkClass: null });
      for (const c of cases) {
        const accent = c.react.props.__accent;
        const custom = Boolean(c.react.props.custom);
        const cls = custom ? "badge badge-custom" : "badge";
        const color = custom ? `var(--accent-${accent})` : null;
        const styleAttr = color ? ` style="color: ${color}"` : "";
        c.vanilla = {
          html: `<span class="${cls}"${styleAttr}>${custom ? accent : "Badge"}</span>`,
          code: `<span class="${cls}"${styleAttr}>${custom ? accent : "Badge"}</span>`,
        };
        c.react.children = custom ? accent : "Badge";
        c.svelte.children = custom ? accent : "Badge";
        c.react.props = custom ? { custom: true, style: { color } } : {};
        c.svelte.props = custom ? { custom: true, style: `color: ${color}` } : {};
        c.react.code = custom
          ? `import { Badge } from "@nnavales/ui/react";\n\n<Badge custom style={{ color: "${color}" }}>${accent}</Badge>`
          : `import { Badge } from "@nnavales/ui/react";\n\n<Badge>Badge</Badge>`;
        c.svelte.code = custom
          ? `<script>\n  import { Badge } from "@nnavales/ui/svelte";\n</script>\n\n<Badge custom style="color: ${color}">${accent}</Badge>`
          : `<script>\n  import { Badge } from "@nnavales/ui/svelte";\n</script>\n\n<Badge>Badge</Badge>`;
      }
    }
    if (name === "ToggleGroup") {
      cases.length = 0;
      seen.clear();
      const items = [
        { value: "left", label: "Left" },
        { value: "center", label: "Center" },
        { value: "right", label: "Right" },
      ];
      addCase("ToggleGroup", null, { items, defaultValue: "left" }, "base", { frameworkClass: null });
      addCase("sm", null, { items, defaultValue: "left", size: "sm" }, "size", { frameworkClass: null });
      addCase("lg", null, { items, defaultValue: "left", size: "lg" }, "size", { frameworkClass: null });
      addCase("vertical", null, { items, defaultValue: "left", orientation: "vertical" }, "layout", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        const size = p.size;
        const vertical = p.orientation === "vertical";
        const cls = ["toggle-group", size === "sm" ? "toggle-group-sm" : size === "lg" ? "toggle-group-lg" : "", vertical ? "toggle-group-vertical" : ""].filter(Boolean).join(" ");
        const buttons = items.map((it) => `<button type="button" class="toggle-group-item" data-value="${it.value}" aria-pressed="${it.value === "left" ? "true" : "false"}">${it.label}</button>`).join("");
        const buttonsCode = items.map((it) => `  <button type="button" class="toggle-group-item" data-value="${it.value}" aria-pressed="${it.value === "left" ? "true" : "false"}">${it.label}</button>`).join("\n");
        c.vanilla = {
          html: `<div class="${cls}" role="group">${buttons}</div>`,
          code: `<div class="${cls}" role="group">\n${buttonsCode}\n</div>\n\n<script>\n  import { ToggleGroup } from "@nnavales/ui";\n  ToggleGroup.init(document);\n</script>`,
        };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { items, defaultValue: "left", ...(size ? { size } : {}), ...(vertical ? { orientation: "vertical" } : {}) };
        c.svelte.props = { ...c.react.props };
        const extra = `${size ? ` size="${size}"` : ""}${vertical ? ' orientation="vertical"' : ""}`;
        c.react.code = `import { ToggleGroup } from "@nnavales/ui/react";\n\nconst items = [\n  { value: "left", label: "Left" },\n  { value: "center", label: "Center" },\n  { value: "right", label: "Right" },\n];\n\n<ToggleGroup items={items} defaultValue="left"${extra} />`;
        c.svelte.code = `<script>\n  import { ToggleGroup } from "@nnavales/ui/svelte";\n\n  const items = [\n    { value: "left", label: "Left" },\n    { value: "center", label: "Center" },\n    { value: "right", label: "Right" },\n  ];\n</script>\n\n<ToggleGroup {items} defaultValue="left"${extra} />`;
      }
    }
    if (name === "Combobox") {
      cases.length = 0;
      seen.clear();
      addCase("Combobox", null, { placeholder: "Select a framework..." }, "base", { frameworkClass: null });
      addCase("sm", null, { placeholder: "Select a framework...", size: "sm" }, "size", { frameworkClass: null });
      addCase("lg", null, { placeholder: "Select a framework...", size: "lg" }, "size", { frameworkClass: null });
      addCase("multiple", null, { placeholder: "Select frameworks...", multiple: true }, "prop", { frameworkClass: null });
      addCase("disabled", null, { placeholder: "Select a framework...", disabled: true }, "state", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        const multiple = Boolean(p.multiple);
        const disabled = Boolean(p.disabled);
        const size = p.size;
        const placeholder = p.placeholder || "";
        const sizeCls = size ? ` combobox-${size}` : "";
        const attrs = `${multiple ? ' data-multiple="true"' : ""}${disabled ? ' aria-disabled="true"' : ""}`;
        const items = `    <div class="combobox-item" data-value="next">Next.js</div>\n    <div class="combobox-item" data-value="svelte">SvelteKit</div>\n    <div class="combobox-item" data-value="astro">Astro</div>`;
        c.vanilla = {
          html: `<div class="combobox${sizeCls}"${attrs}><input class="input" placeholder="${placeholder}"${disabled ? " disabled" : ""} /><div class="combobox-content">${items.replace(/\n    /g, "")}</div></div>`,
          code: `<div class="combobox${sizeCls}"${attrs}>\n  <input class="input" placeholder="${placeholder}"${disabled ? " disabled" : ""} />\n  <div class="combobox-content">\n${items}\n  </div>\n</div>\n\n<script>\n  import { Combobox } from "@nnavales/ui";\n  Combobox.init(document);\n</script>`,
        };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = { placeholder, ...(size ? { size } : {}), ...(multiple ? { multiple: true } : {}), ...(disabled ? { disabled: true } : {}) };
        c.svelte.props = { ...c.react.props };
        const extra = `${size ? ` size="${size}"` : ""}${multiple ? " multiple" : ""}${disabled ? " disabled" : ""}`;
        c.react.code = `import { Combobox, ComboboxItem } from "@nnavales/ui/react";\n\n<Combobox placeholder="${placeholder}"${extra}>\n  <ComboboxItem value="next">Next.js</ComboboxItem>\n  <ComboboxItem value="svelte">SvelteKit</ComboboxItem>\n  <ComboboxItem value="astro">Astro</ComboboxItem>\n</Combobox>`;
        c.svelte.code = `<script>\n  import { Combobox, ComboboxItem } from "@nnavales/ui/svelte";\n</script>\n\n<Combobox placeholder="${placeholder}"${extra}>\n  <ComboboxItem value="next">Next.js</ComboboxItem>\n  <ComboboxItem value="svelte">SvelteKit</ComboboxItem>\n  <ComboboxItem value="astro">Astro</ComboboxItem>\n</Combobox>`;
      }
    }
    if (name === "Calendar") {
      cases.length = 0;
      seen.clear();
      addCase("Calendar", null, {}, "base", { frameworkClass: null });
      for (const c of cases) {
        c.vanilla = {
          html: `<div class="calendar-basic" data-calendar></div>`,
          code: `<div class="calendar-basic" data-calendar></div>\n\n<script>\n  import { Calendar } from "@nnavales/ui";\n  Calendar.init(document);\n</script>`,
        };
        c.react.children = null;
        c.svelte.children = null;
        c.react.props = {};
        c.svelte.props = {};
        c.react.code = `import { Calendar } from "@nnavales/ui/react";\n\n<Calendar />`;
        c.svelte.code = `<script>\n  import { Calendar } from "@nnavales/ui/svelte";\n</script>\n\n<Calendar />`;
      }
    }
    if (name === "NativeSelect") {
      cases.length = 0;
      seen.clear();
      const options = [
        { value: "apple", label: "Apple" },
        { value: "banana", label: "Banana" },
        { value: "cherry", label: "Cherry" },
      ];
      addCase("NativeSelect", null, { "aria-label": "Fruit", options }, "base", { frameworkClass: null });
      addCase("sm", null, { "aria-label": "Fruit", options, size: "sm" }, "size", { frameworkClass: null });
      addCase("lg", null, { "aria-label": "Fruit", options, size: "lg" }, "size", { frameworkClass: null });
      addCase("disabled", null, { "aria-label": "Fruit", options, disabled: true }, "state", { frameworkClass: null });
      addCase("invalid", null, { "aria-label": "Fruit", options, "aria-invalid": "true" }, "state", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        const size = p.size;
        const disabled = Boolean(p.disabled);
        const invalid = p["aria-invalid"] === "true";
        const cls = size === "sm" ? "native-select native-select-sm" : size === "lg" ? "native-select native-select-lg" : "native-select";
        const attrs = `${disabled ? " disabled" : ""}${invalid ? ' aria-invalid="true"' : ""}`;
        const optsHtml = options.map((o) => `<option value="${o.value}">${o.label}</option>`).join("");
        const optsCode = options.map((o) => `  <option value="${o.value}">${o.label}</option>`).join("\n");
        c.vanilla = {
          html: `<div class="native-select-wrapper"><select class="${cls}" aria-label="Fruit"${attrs}>${optsHtml}</select></div>`,
          code: `<select class="${cls}" aria-label="Fruit"${attrs}>\n${optsCode}\n</select>\n\n<script>\n  import { NativeSelect } from "@nnavales/ui";\n  NativeSelect.init(document);\n</script>`,
        };
        c.react.props = { "aria-label": "Fruit", options, ...(size ? { size } : {}), ...(disabled ? { disabled: true } : {}), ...(invalid ? { "aria-invalid": "true" } : {}) };
        c.svelte.props = { ...c.react.props };
        c.react.children = null;
        c.svelte.children = null;
        const extra = `${size ? ` size="${size}"` : ""}${disabled ? " disabled" : ""}${invalid ? ' aria-invalid="true"' : ""}`;
        c.react.code = `import { NativeSelect } from "@nnavales/ui/react";\n\nconst options = [\n  { value: "apple", label: "Apple" },\n  { value: "banana", label: "Banana" },\n  { value: "cherry", label: "Cherry" },\n];\n\n<NativeSelect aria-label="Fruit" options={options}${extra} />`;
        c.svelte.code = `<script>\n  import { NativeSelect } from "@nnavales/ui/svelte";\n\n  const options = [\n    { value: "apple", label: "Apple" },\n    { value: "banana", label: "Banana" },\n    { value: "cherry", label: "Cherry" },\n  ];\n</script>\n\n<NativeSelect aria-label="Fruit" {options}${extra} />`;
      }
    }
    if (name === "Select") {
      cases.length = 0;
      seen.clear();
      const items = [
        { value: "apple", label: "Apple" },
        { value: "banana", label: "Banana" },
        { value: "cherry", label: "Cherry" },
      ];
      const grouped = [
        { label: "Fruits", items: [{ value: "apple", label: "Apple" }, { value: "banana", label: "Banana" }] },
        { label: "Vegetables", items: [{ value: "carrot", label: "Carrot" }, { value: "lettuce", label: "Lettuce" }] },
      ];
      const longItems = Array.from({ length: 12 }, (_, i) => ({ value: `item-${i + 1}`, label: `Option ${i + 1}` }));
      addCase("Select", null, { items, placeholder: "Select a fruit", label: "Fruit" }, "base", { frameworkClass: null });
      addCase("sm", null, { items, placeholder: "Select a fruit", label: "Fruit", size: "sm" }, "size", { frameworkClass: null });
      addCase("lg", null, { items, placeholder: "Select a fruit", label: "Fruit", size: "lg" }, "size", { frameworkClass: null });
      addCase("searchable", null, { items, placeholder: "Select a fruit", label: "Fruit", searchable: true }, "prop", { frameworkClass: null });
      addCase("grouped", null, { groups: grouped, placeholder: "Select food", label: "Food" }, "content", { frameworkClass: null });
      addCase("long list", null, { items: longItems, placeholder: "Select option", label: "Option" }, "content", { frameworkClass: null });
      addCase("disabled", null, { items, placeholder: "Select a fruit", label: "Fruit", disabled: true }, "state", { frameworkClass: null });
      addCase("invalid", null, { items, placeholder: "Select a fruit", label: "Fruit", invalid: true }, "state", { frameworkClass: null });
      for (const c of cases) {
        const p = c.react.props;
        const searchable = Boolean(p.searchable);
        const disabled = Boolean(p.disabled);
        const invalid = Boolean(p.invalid);
        const placeholder = p.placeholder || "Select";
        const label = p.label || "Select";
        const caseItems = (p.items || []);
        const caseGroups = p.groups || null;
        const searchHtml = searchable ? `<div class="select-search"><input class="input" type="search" placeholder="Search..." /></div>` : "";
        const groupsForHtml = caseGroups || [{ label: null, items: caseItems }];
        const groupsHtml = groupsForHtml.map((g) => {
          const labelHtml = g.label ? `<div class="select-group-label">${g.label}</div>` : "";
          const itemsHtml = g.items.map((it) => `<div class="select-item" role="option" data-value="${it.value}">${it.label}</div>`).join("");
          return `<div class="select-group">${labelHtml}${itemsHtml}</div>`;
        }).join("");
        const groupsCode = groupsForHtml.map((g) => {
          const labelHtml = g.label ? `      <div class="select-group-label">${g.label}</div>\n` : "";
          const itemsHtml = g.items.map((it) => `      <div class="select-item" role="option" data-value="${it.value}">${it.label}</div>`).join("\n");
          return `    <div class="select-group">\n${labelHtml}${itemsHtml}\n    </div>`;
        }).join("\n");
        const size = p.size;
        const sizeCls = size ? ` select-${size}` : "";
        const rootAttrs = ` class="select${sizeCls}" placeholder="${placeholder}"${disabled ? ' aria-disabled="true"' : ""}${invalid ? ' aria-invalid="true"' : ""}`;
        c.vanilla = {
          html: `<div${rootAttrs}>${searchHtml}${groupsHtml}</div>`,
          code: `<div class="select${sizeCls}" placeholder="${placeholder}"${disabled ? ' aria-disabled="true"' : ""}${invalid ? ' aria-invalid="true"' : ""}>\n${searchable ? '  <div class="select-search">\n    <input class="input" type="search" placeholder="Search..." />\n  </div>\n' : ''}${groupsCode}\n</div>\n\n<script>\n  import { Select } from "@nnavales/ui";\n  Select.init(document);\n</script>`,
        };
        c.react.children = null;
        c.svelte.children = null;
        const extra = `${size ? ` size="${size}"` : ""}${searchable ? " searchable" : ""}${disabled ? " disabled" : ""}${invalid ? " invalid" : ""}`;
        const dataName = caseGroups ? "groups" : "items";
        const dataVal = caseGroups || caseItems;
        const dataLiteral = JSON.stringify(dataVal, null, 2);
        const dataLiteralSvelte = JSON.stringify(dataVal, null, 4).replace(/\n/g, "\n  ");
        c.react.props = caseGroups
          ? { groups: caseGroups, placeholder, label, ...(size ? { size } : {}), ...(searchable ? { searchable: true } : {}), ...(disabled ? { disabled: true } : {}), ...(invalid ? { invalid: true } : {}) }
          : { items: caseItems, placeholder, label, ...(size ? { size } : {}), ...(searchable ? { searchable: true } : {}), ...(disabled ? { disabled: true } : {}), ...(invalid ? { invalid: true } : {}) };
        c.svelte.props = { ...c.react.props };
        c.react.code = `import { Select } from "@nnavales/ui/react";\n\nconst ${dataName} = ${dataLiteral};\n\n<Select ${dataName}={${dataName}} placeholder="${placeholder}" label="${label}"${extra} />`;
        c.svelte.code = `<script>\n  import { Select } from "@nnavales/ui/svelte";\n\n  const ${dataName} = ${dataLiteralSvelte};\n</script>\n\n<Select {${dataName}} placeholder="${placeholder}" label="${label}"${extra} />`;
      }
    }
    if (name === "Slider") {
      cases.length = 0;
      seen.clear();
      addCase("Slider", null, { defaultValue: 35, "aria-label": "Volume" }, "base", { frameworkClass: null });
      addCase("step", null, { defaultValue: 40, step: 4, min: 0, max: 100, "aria-label": "Volume" }, "prop", { frameworkClass: null });
      addCase("range", null, { defaultValue: [25, 75], "aria-label": "Price range" }, "state", { frameworkClass: null });
      addCase("vertical", null, { defaultValue: 35, orientation: "vertical", "aria-label": "Volume" }, "layout", { frameworkClass: null });
      addCase("disabled", null, { defaultValue: 35, disabled: true, "aria-label": "Volume" }, "state", { frameworkClass: null });
      for (const c of cases) {
        const val = c.react.props.defaultValue;
        const valueStr = Array.isArray(val) ? val.join(",") : String(val ?? 35);
        const vertical = c.react.props.orientation === "vertical";
        const disabled = Boolean(c.react.props.disabled);
        const step = c.react.props.step;
        const label = c.react.props["aria-label"] || "Volume";
        const attrs = ` data-min="0" data-max="100" data-value="${valueStr}" aria-label="${label}"${step !== undefined ? ` data-step="${step}"` : ""}${vertical ? ' aria-orientation="vertical"' : ""}${disabled ? ' aria-disabled="true"' : ""}`;
        const style = vertical ? ' style="height: calc(var(--u) * 40)"' : "";
        c.vanilla = {
          html: `<div class="stack" style="gap: var(--spacing-2); width: 100%"><div class="cluster" style="justify-content: space-between"><span class="caption">Value</span><span class="caption" data-slider-value>${valueStr}</span></div><div class="slider"${attrs}${style}></div></div>`,
          code: `<div class="slider" data-min="0" data-max="100" data-value="${valueStr}" aria-label="${label}"${step !== undefined ? ` data-step="${step}"` : ""}${vertical ? ' aria-orientation="vertical"' : ""}${disabled ? ' aria-disabled="true"' : ""}></div>\n\n<script>\n  import { Slider } from "@nnavales/ui";\n  Slider.init(document);\n</script>`,
        };
        c.react.props = { defaultValue: val, "aria-label": label, ...(step !== undefined ? { step } : {}), ...(vertical ? { orientation: "vertical" } : {}), ...(disabled ? { disabled: true } : {}) };
        c.svelte.props = { ...c.react.props };
        c.react.children = null;
        c.svelte.children = null;
        const valProp = Array.isArray(val) ? `{[${val.join(", ")}]}` : `{${val}}`;
        const extra = `${step !== undefined ? ` step={${step}}` : ""}${vertical ? ' orientation="vertical"' : ""}${disabled ? " disabled" : ""}`;
        c.react.code = `import { Slider } from "@nnavales/ui/react";\n\n<Slider defaultValue=${valProp} aria-label="${label}"${extra} />`;
        c.svelte.code = `<script>\n  import { Slider } from "@nnavales/ui/svelte";\n</script>\n\n<Slider defaultValue=${valProp} aria-label="${label}"${extra} />`;
      }
    }
    if (name === "Switch") {
      cases.length = 0;
      seen.clear();
      addCase("Switch", null, {}, "base", { frameworkClass: null });
      addCase("checked", null, { defaultChecked: true }, "state", { frameworkClass: null });
      addCase("disabled", null, { disabled: true }, "state", { frameworkClass: null });
      addCase("disabled checked", null, { defaultChecked: true, disabled: true }, "state", { frameworkClass: null });
      for (const c of cases) {
        const checked = Boolean(c.react.props.defaultChecked);
        const disabled = Boolean(c.react.props.disabled);
        const attrs = `${checked ? " checked" : ""}${disabled ? " disabled" : ""}`;
        c.vanilla = {
          html: `<label class="label"><input type="checkbox" class="switch" role="switch"${attrs} /> Airplane mode</label>`,
          code: `<label class="label">\n  <input type="checkbox" class="switch" role="switch"${attrs} />\n  Airplane mode\n</label>`,
        };
        c.react.props = { ...(checked ? { defaultChecked: true } : {}), ...(disabled ? { disabled: true } : {}) };
        c.svelte.props = { ...(checked ? { checked: true } : {}), ...(disabled ? { disabled: true } : {}) };
        c.react.children = null;
        c.svelte.children = null;
        const rprops = `${checked ? " defaultChecked" : ""}${disabled ? " disabled" : ""}`;
        const sprops = `${checked ? " checked" : ""}${disabled ? " disabled" : ""}`;
        c.react.code = `import { Switch } from "@nnavales/ui/react";\n\n<label className="label">\n  <Switch${rprops} />\n  Airplane mode\n</label>`;
        c.svelte.code = `<script>\n  import { Switch } from "@nnavales/ui/svelte";\n</script>\n\n<label class="label">\n  <Switch${sprops} />\n  Airplane mode\n</label>`;
      }
    }
    if (name === "Radio") {
      cases.length = 0;
      seen.clear();
      addCase("Radio", null, { name: "radio-demo" }, "base", { frameworkClass: null });
      addCase("checked", null, { name: "radio-demo-checked", defaultChecked: true }, "state", { frameworkClass: null });
      addCase("disabled", null, { name: "radio-demo-disabled", disabled: true }, "state", { frameworkClass: null });
      addCase("disabled checked", null, { name: "radio-demo-disabled-checked", defaultChecked: true, disabled: true }, "state", { frameworkClass: null });
      for (const c of cases) {
        const checked = Boolean(c.react.props.defaultChecked);
        const disabled = Boolean(c.react.props.disabled);
        const nameAttr = c.react.props.name || "radio-demo";
        const attrs = ` name="${nameAttr}"${checked ? " checked" : ""}${disabled ? " disabled" : ""}`;
        c.vanilla = {
          html: `<label class="label"><input type="radio" class="radio"${attrs} /> Option</label>`,
          code: `<label class="label">\n  <input type="radio" class="radio"${attrs} />\n  Option\n</label>`,
        };
        c.react.props = { name: nameAttr, ...(checked ? { defaultChecked: true } : {}), ...(disabled ? { disabled: true } : {}) };
        c.svelte.props = { name: nameAttr, ...(checked ? { checked: true } : {}), ...(disabled ? { disabled: true } : {}) };
        c.react.children = null;
        c.svelte.children = null;
        const rprops = ` name="${nameAttr}"${checked ? " defaultChecked" : ""}${disabled ? " disabled" : ""}`;
        const sprops = ` name="${nameAttr}"${checked ? " checked" : ""}${disabled ? " disabled" : ""}`;
        c.react.code = `import { Radio } from "@nnavales/ui/react";\n\n<label className="label">\n  <Radio${rprops} />\n  Option\n</label>`;
        c.svelte.code = `<script>\n  import { Radio } from "@nnavales/ui/svelte";\n</script>\n\n<label class="label">\n  <Radio${sprops} />\n  Option\n</label>`;
      }
    }
    if (name === "Checkbox") {
      cases.length = 0;
      seen.clear();
      addCase("Checkbox", null, {}, "base", { frameworkClass: null });
      addCase("checked", null, { defaultChecked: true }, "state", { frameworkClass: null });
      addCase("disabled", null, { disabled: true }, "state", { frameworkClass: null });
      addCase("disabled checked", null, { defaultChecked: true, disabled: true }, "state", { frameworkClass: null });
      for (const c of cases) {
        const checked = Boolean(c.react.props.defaultChecked);
        const disabled = Boolean(c.react.props.disabled);
        const attrs = `${checked ? " checked" : ""}${disabled ? " disabled" : ""}`;
        c.vanilla = {
          html: `<label class="label"><input type="checkbox" class="checkbox"${attrs} /> Accept terms</label>`,
          code: `<label class="label">\n  <input type="checkbox" class="checkbox"${attrs} />\n  Accept terms\n</label>`,
        };
        c.react.props = { ...(checked ? { defaultChecked: true } : {}), ...(disabled ? { disabled: true } : {}) };
        c.svelte.props = { ...(checked ? { checked: true } : {}), ...(disabled ? { disabled: true } : {}) };
        c.react.children = null;
        c.svelte.children = null;
        const rprops = `${checked ? " defaultChecked" : ""}${disabled ? " disabled" : ""}`;
        const sprops = `${checked ? " checked" : ""}${disabled ? " disabled" : ""}`;
        c.react.code = `import { Checkbox } from "@nnavales/ui/react";\n\n<label className="label">\n  <Checkbox${rprops} />\n  Accept terms\n</label>`;
        c.svelte.code = `<script>\n  import { Checkbox } from "@nnavales/ui/svelte";\n</script>\n\n<label class="label">\n  <Checkbox${sprops} />\n  Accept terms\n</label>`;
      }
    }
    if (name === "Textarea") {
      cases.length = 0;
      seen.clear();
      addCase("Textarea", null, { placeholder: "Write a message..." }, "base", { frameworkClass: null });
      addCase("sm", null, { size: "sm", placeholder: "Small" }, "size", { frameworkClass: null });
      addCase("lg", null, { size: "lg", placeholder: "Large" }, "size", { frameworkClass: null });
      addCase("invalid", null, { placeholder: "Invalid message", "aria-invalid": "true" }, "state", { frameworkClass: null });
      addCase("disabled", null, { placeholder: "Disabled", disabled: true }, "state", { frameworkClass: null });
      for (const c of cases) {
        const size = c.react.props.size;
        const cls = size === "sm" ? "textarea textarea-sm" : size === "lg" ? "textarea textarea-lg" : "textarea";
        const ph = c.react.props.placeholder || "Write a message...";
        const invalid = c.react.props["aria-invalid"] === "true";
        const disabled = Boolean(c.react.props.disabled);
        const attrs = `${invalid ? ' aria-invalid="true"' : ""}${disabled ? " disabled" : ""}`;
        c.vanilla = {
          html: `<textarea class="${cls}" placeholder="${ph}" aria-label="Message"${attrs}></textarea>`,
          code: `<textarea class="${cls}" placeholder="${ph}" aria-label="Message"${attrs}></textarea>`,
        };
        c.react.props = { ...(size ? { size } : {}), placeholder: ph, "aria-label": "Message", ...(invalid ? { "aria-invalid": "true" } : {}), ...(disabled ? { disabled: true } : {}) };
        c.svelte.props = { ...c.react.props };
        c.react.children = null;
        c.svelte.children = null;
        const sizeProp = size ? ` size="${size}"` : "";
        const stateProps = `${invalid ? ' aria-invalid="true"' : ""}${disabled ? " disabled" : ""}`;
        c.react.code = `import { Textarea } from "@nnavales/ui/react";\n\n<Textarea${sizeProp} placeholder="${ph}" aria-label="Message"${stateProps} />`;
        c.svelte.code = `<script>\n  import { Textarea } from "@nnavales/ui/svelte";\n</script>\n\n<Textarea${sizeProp} placeholder="${ph}" aria-label="Message"${stateProps} />`;
      }
    }
    if (name === "Input") {
      // Replace generic class/prop dupes with clean cases.
      cases.length = 0;
      seen.clear();
      addCase("Input", null, { placeholder: "Email" }, "base", { frameworkClass: null });
      addCase("sm", null, { size: "sm", placeholder: "Small" }, "size", { frameworkClass: null });
      addCase("lg", null, { size: "lg", placeholder: "Large" }, "size", { frameworkClass: null });
      addCase("invalid", null, { placeholder: "Invalid email", "aria-invalid": "true" }, "state", { frameworkClass: null });
      addCase("disabled", null, { placeholder: "Disabled", disabled: true }, "state", { frameworkClass: null });
      for (const c of cases) {
        const size = c.react.props.size;
        const cls = size === "sm" ? "input input-sm" : size === "lg" ? "input input-lg" : "input";
        const ph = c.react.props.placeholder || "Email";
        const invalid = c.react.props["aria-invalid"] === "true";
        const disabled = Boolean(c.react.props.disabled);
        const attrs = `${invalid ? ' aria-invalid="true"' : ""}${disabled ? " disabled" : ""}`;
        c.vanilla = { html: `<input class="${cls}" type="email" placeholder="${ph}"${attrs} />`, code: `<input class="${cls}" type="email" placeholder="${ph}"${attrs} />` };
        c.react.props = { ...(size ? { size } : {}), type: "email", placeholder: ph, ...(invalid ? { "aria-invalid": "true" } : {}), ...(disabled ? { disabled: true } : {}) };
        c.svelte.props = { ...(size ? { size } : {}), type: "email", placeholder: ph, ...(invalid ? { "aria-invalid": "true" } : {}), ...(disabled ? { disabled: true } : {}) };
        c.react.children = null;
        c.svelte.children = null;
        const sizeProp = size ? ` size="${size}"` : "";
        const stateProps = `${invalid ? ' aria-invalid="true"' : ""}${disabled ? " disabled" : ""}`;
        c.react.code = `import { Input } from "@nnavales/ui/react";\n\n<Input${sizeProp} type="email" placeholder="${ph}"${stateProps} />`;
        c.svelte.code = `<script>\n  import { Input } from "@nnavales/ui/svelte";\n</script>\n\n<Input${sizeProp} type="email" placeholder="${ph}"${stateProps} />`;
      }
    }
    if (name === "Label") {
      addCase("required", "label-required", { required: true }, "variant", { frameworkClass: null });
      for (const c of cases) {
        if (c.title === "Label") {
          c.vanilla = {
            html: `<div class="stack" style="gap: var(--spacing-2)"><label class="label" for="label-demo-email">Email</label><input class="input" id="label-demo-email" type="email" placeholder="you@example.com" /></div>`,
            code: `<div class="stack" style="gap: var(--spacing-2)">\n  <label class="label" for="email">Email</label>\n  <input class="input" id="email" type="email" placeholder="you@example.com" />\n</div>`,
          };
          c.react.props = { htmlFor: "label-demo-email" };
          c.react.children = "Email";
          c.react.code = `import { Label } from "@nnavales/ui/react";\n\n<div className="stack" style={{ gap: "var(--spacing-2)" }}>\n  <Label htmlFor="email">Email</Label>\n  <input className="input" id="email" type="email" placeholder="you@example.com" />\n</div>`;
          c.svelte.props = { for: "label-demo-email" };
          c.svelte.children = "Email";
          c.svelte.code = `<script>\n  import { Label } from "@nnavales/ui/svelte";\n</script>\n\n<div class="stack" style="gap: var(--spacing-2)">\n  <Label for="email">Email</Label>\n  <input class="input" id="email" type="email" placeholder="you@example.com" />\n</div>`;
        }
        if (c.title === "required") {
          c.vanilla = {
            html: `<div class="stack" style="gap: var(--spacing-2)"><label class="label label-required" for="label-demo-name">Name</label><input class="input" id="label-demo-name" type="text" placeholder="Your name" required /></div>`,
            code: `<div class="stack" style="gap: var(--spacing-2)">\n  <label class="label label-required" for="name">Name</label>\n  <input class="input" id="name" type="text" placeholder="Your name" required />\n</div>`,
          };
          c.react.props = { htmlFor: "label-demo-name", required: true };
          c.react.children = "Name";
          c.react.code = `import { Label } from "@nnavales/ui/react";\n\n<div className="stack" style={{ gap: "var(--spacing-2)" }}>\n  <Label htmlFor="name" required>Name</Label>\n  <input className="input" id="name" type="text" placeholder="Your name" required />\n</div>`;
          c.svelte.props = { for: "label-demo-name", required: true };
          c.svelte.children = "Name";
          c.svelte.code = `<script>\n  import { Label } from "@nnavales/ui/svelte";\n</script>\n\n<div class="stack" style="gap: var(--spacing-2)">\n  <Label for="name" required>Name</Label>\n  <input class="input" id="name" type="text" placeholder="Your name" required />\n</div>`;
        }
      }
    }
    if (name === "Callout") {
      addCase("success", null, { tone: "success", title: "Heads up" }, "variant", { frameworkClass: null });
      addCase("warning", null, { tone: "warning", title: "Heads up" }, "variant", { frameworkClass: null });
      addCase("danger", null, { tone: "danger", title: "Heads up" }, "variant", { frameworkClass: null });
    }
    if (name === "Button") {
      addCase("action", null, { variant: "action" }, "variant", { frameworkClass: null });
      addCase("ghost", null, { variant: "ghost" }, "variant", { frameworkClass: null });
      addCase("destructive", null, { variant: "destructive" }, "variant", { frameworkClass: null });
      addCase("link", null, { variant: "link" }, "variant", { frameworkClass: null });
      addCase("sm", null, { size: "sm" }, "size", { frameworkClass: null });
      addCase("lg", null, { size: "lg" }, "size", { frameworkClass: null });
      addCase("icon", "btn-icon", { icon: true, "aria-label": "Search" }, "layout", { frameworkClass: null });
      addCase("block", "btn-block", { block: true }, "layout", { frameworkClass: null });
      addCase("between", "btn-between", { between: true }, "layout", { frameworkClass: null });
      addCase("start", "btn-start", { start: true }, "layout", { frameworkClass: null });

      const iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>';
      for (const c of cases) {
        if (c.title === "icon") {
          c.vanilla = { html: `<button type="button" class="btn btn-icon" aria-label="Search">${iconSvg}</button>`, code: `<button type="button" class="btn btn-icon" aria-label="Search">\n  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n    <circle cx="11" cy="11" r="8" />\n    <path d="m21 21-4.35-4.35" />\n  </svg>\n</button>` };
          c.react.children = null;
          c.react.code = `import { Button } from "@nnavales/ui/react";\n\n<Button icon aria-label="Search">\n  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">\n    <circle cx="11" cy="11" r="8" />\n    <path d="m21 21-4.35-4.35" />\n  </svg>\n</Button>`;
          c.svelte.children = null;
          c.svelte.code = `<script>\n  import { Button } from "@nnavales/ui/svelte";\n</script>\n\n<Button icon aria-label="Search">\n  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n    <circle cx="11" cy="11" r="8" />\n    <path d="m21 21-4.35-4.35" />\n  </svg>\n</Button>`;
        }
        if (c.title === "between") {
          c.vanilla = { html: `<button type="button" class="btn btn-between"><span>Label</span><span aria-hidden="true">→</span></button>`, code: `<button type="button" class="btn btn-between"><span>Label</span><span aria-hidden="true">→</span></button>` };
          c.react.children = null;
          c.react.code = `import { Button } from "@nnavales/ui/react";\n\n<Button between>\n  <span>Label</span>\n  <span aria-hidden="true">→</span>\n</Button>`;
          c.svelte.children = null;
          c.svelte.code = `<script>\n  import { Button } from "@nnavales/ui/svelte";\n</script>\n\n<Button between>\n  <span>Label</span>\n  <span aria-hidden="true">→</span>\n</Button>`;
        }
        if (c.title === "start") {
          c.vanilla = { html: `<button type="button" class="btn btn-start"><span aria-hidden="true">←</span><span>Back</span></button>`, code: `<button type="button" class="btn btn-start"><span aria-hidden="true">←</span><span>Back</span></button>` };
          c.react.children = null;
          c.react.code = `import { Button } from "@nnavales/ui/react";\n\n<Button start>\n  <span aria-hidden="true">←</span>\n  <span>Back</span>\n</Button>`;
          c.svelte.children = null;
          c.svelte.code = `<script>\n  import { Button } from "@nnavales/ui/svelte";\n</script>\n\n<Button start>\n  <span aria-hidden="true">←</span>\n  <span>Back</span>\n</Button>`;
        }
      }
    }
    if (name === "Empty") {
      addCase("with icon", null, { title: "No results", description: "Try adjusting your search.", icon: "search" }, "prop", { frameworkClass: null });
      const iconCase = cases[cases.length - 1];
      if (iconCase) {
        iconCase.react.code = `import { Empty } from "@nnavales/ui/react";\n\n<Empty\n  icon={\n    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">\n      <circle cx="11" cy="11" r="8" />\n      <path d="m21 21-4.35-4.35" />\n    </svg>\n  }\n  title="No results"\n  description="Try adjusting your search."\n/>`;
        iconCase.svelte.code = `<script>\n  import { Empty } from "@nnavales/ui/svelte";\n</script>\n\n<Empty title="No results" description="Try adjusting your search.">\n  {#snippet icon()}\n    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n      <circle cx="11" cy="11" r="8" />\n      <path d="m21 21-4.35-4.35" />\n    </svg>\n  {/snippet}\n</Empty>`;
      }
      addCase("with actions", null, { title: "No results", description: "Try adjusting your search." }, "prop", { frameworkClass: null });
      // patch the last case for custom children/code
      const last = cases[cases.length - 1];
      if (last) {
        last.react.children = "Retry";
        last.react.code = `import { Empty, Button } from "@nnavales/ui/react";\n\n<Empty title="No results" description="Try adjusting your search.">\n  <Button>Retry</Button>\n  <Button variant="secondary">Learn more</Button>\n</Empty>`;
        last.svelte.children = "Retry";
        last.svelte.code = `<script>\n  import { Empty, Button } from "@nnavales/ui/svelte";\n</script>\n\n<Empty title="No results" description="Try adjusting your search.">\n  <Button>Retry</Button>\n  <Button variant="secondary">Learn more</Button>\n</Empty>`;
        last.vanilla.html = `<div class="empty"><p class="empty-title">No results</p><p class="empty-description">Try another query.</p><div class="empty-actions"><button type="button" class="btn">Retry</button><button type="button" class="btn btn-secondary">Learn more</button></div></div>`;
        last.vanilla.code = last.vanilla.html;
      }
    }

    matrix[name] = cases;
  }
  return matrix;
};

export const generateSvelteAutoFixtures = ({ matrix, rootDir }) => {
  const autoDir = resolve(rootDir, "apps/docs/src/native-svelte/auto");
  mkdirSync(autoDir, { recursive: true });
  for (const [name, cases] of Object.entries(matrix)) {
    const slug = kebab(name);
    const handPath = resolve(rootDir, "apps/docs/src/native-svelte", `${slug}.svelte`);
    if (existsSync(handPath)) continue;
    const baseCase = cases[0];
    if (!baseCase) continue;
    writeFileSync(resolve(autoDir, `${slug}.svelte`), `${baseCase.svelte.code}\n`);
  }
};
