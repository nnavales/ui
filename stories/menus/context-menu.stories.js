import { ContextMenu } from "ui-library";
const checkIcon = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>`;
const dotIcon = `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor" /></svg>`;
const triggerStyle = "display:inline-flex;align-items:center;justify-content:center;min-width:260px;min-height:112px;border:1px dashed var(--border);border-radius:var(--radius);color:var(--muted-foreground);cursor:context-menu;";

const hostsByStory = new Map();

const findAll = (root, selector) => [
  ...(root.matches?.(selector) ? [root] : []),
  ...root.querySelectorAll(selector),
];

const openMenus = (root) => {
  findAll(root, ".context-menu").forEach((menu) => {
    const trigger = menu.querySelector(".context-menu-trigger");
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    trigger.dispatchEvent(new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: rect.left + 16,
      clientY: rect.bottom,
    }));
  });
};

const story = (markup, interact = openMenus) => ({
  render: (_args, { id }) => {
    const root = document.createElement("div");
    root.innerHTML = markup;
    hostsByStory.set(id, findAll(root, ".context-menu"));
    ContextMenu.init(root);
    interact(root);
    return root;
  },
});

export default {
  title: "Menus/ContextMenu",
  parameters: { layout: "padded" },
  beforeEach: ({ id }) => () => {
    const hosts = hostsByStory.get(id);
    if (!hosts) return;
    hosts.forEach((host) => ContextMenu.destroy(host));
    hostsByStory.delete(id);
  },
};

export const Default = story(`
  <p class="type-caption">Right-click (or press Enter on) the target. The menu is shown open here for inspection.</p>
  <div class="context-menu">
    <div class="context-menu-trigger" style="${triggerStyle}">Right-click this area</div>
    <div class="context-menu-content">
      <div class="context-menu-label">Document</div>
      <button class="context-menu-item" type="button" data-value="open">Open</button>
      <button class="context-menu-item" type="button" data-value="duplicate">Duplicate</button>
      <div class="context-menu-separator" role="separator"></div>
      <button class="context-menu-item" type="button" data-value="copy-link">Copy link</button>
    </div>
  </div>
`);

export const CheckboxAndRadio = story(`
  <p class="type-caption">Checkboxes toggle independently; radio items share a <code>.context-menu-radio-group</code>.</p>
  <div class="context-menu">
    <div class="context-menu-trigger" style="${triggerStyle}">Right-click for view options</div>
    <div class="context-menu-content">
      <div class="context-menu-label">Show</div>
      <button class="context-menu-checkbox-item" type="button" data-checked aria-checked="true" data-value="grid">
        <span class="context-menu-indicator">${checkIcon}</span>Grid
      </button>
      <button class="context-menu-checkbox-item" type="button" aria-checked="false" data-value="rulers">
        <span class="context-menu-indicator">${checkIcon}</span>Rulers
      </button>
      <div class="context-menu-separator" role="separator"></div>
      <div class="context-menu-label">Zoom</div>
      <div class="context-menu-radio-group" role="group" aria-label="Zoom">
        <button class="context-menu-radio-item" type="button" data-checked aria-checked="true" data-value="fit">
          <span class="context-menu-indicator">${dotIcon}</span>Fit to screen
        </button>
        <button class="context-menu-radio-item" type="button" aria-checked="false" data-value="100">
          <span class="context-menu-indicator">${dotIcon}</span>100%
        </button>
        <button class="context-menu-radio-item" type="button" aria-checked="false" data-value="200">
          <span class="context-menu-indicator">${dotIcon}</span>200%
        </button>
      </div>
    </div>
  </div>
`);

export const Disabled = story(`
  <p class="type-caption">Items carrying <code>data-disabled</code> are inert and dimmed.</p>
  <div class="context-menu">
    <div class="context-menu-trigger" style="${triggerStyle}">Right-click for permissions</div>
    <div class="context-menu-content">
      <div class="context-menu-label">Access</div>
      <button class="context-menu-item" type="button" data-value="view">View</button>
      <button class="context-menu-item" type="button" data-disabled data-value="edit">Edit</button>
      <button class="context-menu-checkbox-item" type="button" data-checked aria-checked="true" data-value="comments">
        <span class="context-menu-indicator">${checkIcon}</span>Comments
      </button>
      <button class="context-menu-checkbox-item" type="button" data-disabled aria-checked="false" data-value="download">
        <span class="context-menu-indicator">${checkIcon}</span>Download
      </button>
      <div class="context-menu-separator" role="separator"></div>
      <div class="context-menu-radio-group" role="group" aria-label="Role">
        <button class="context-menu-radio-item" type="button" data-checked aria-checked="true" data-value="viewer">
          <span class="context-menu-indicator">${dotIcon}</span>Viewer
        </button>
        <button class="context-menu-radio-item" type="button" data-disabled aria-checked="false" data-value="admin">
          <span class="context-menu-indicator">${dotIcon}</span>Admin
        </button>
      </div>
    </div>
  </div>
`);

export const Destructive = story(`
  <p class="type-caption"><code>.context-menu-item-destructive</code> marks irreversible actions.</p>
  <div class="context-menu">
    <div class="context-menu-trigger" style="${triggerStyle}">Right-click a file</div>
    <div class="context-menu-content">
      <button class="context-menu-item" type="button" data-value="rename">Rename</button>
      <button class="context-menu-item" type="button" data-value="archive">Archive</button>
      <div class="context-menu-separator" role="separator"></div>
      <button class="context-menu-item context-menu-item-destructive" type="button" data-value="delete">Delete</button>
      <button class="context-menu-item context-menu-item-destructive" type="button" data-value="purge">
        Empty trash <span class="context-menu-shortcut">⌫</span>
      </button>
    </div>
  </div>
`);

export const Submenu = story(`
  <p class="type-caption">Hover or click the sub-trigger to reveal the nested menu.</p>
  <div class="context-menu">
    <div class="context-menu-trigger" style="${triggerStyle}">Right-click for share options</div>
    <div class="context-menu-content">
      <div class="context-menu-label">Share</div>
      <div class="context-menu-sub">
        <button class="context-menu-sub-trigger" type="button">Invite people</button>
        <div class="context-menu-sub-content">
          <button class="context-menu-item" type="button" data-value="email">By email</button>
          <button class="context-menu-item" type="button" data-value="link">Create link</button>
          <div class="context-menu-separator" role="separator"></div>
          <button class="context-menu-item" type="button" data-disabled data-value="contacts">Import contacts</button>
        </div>
      </div>
      <button class="context-menu-item" type="button" data-value="copy">
        Copy link <span class="context-menu-shortcut">⌘L</span>
      </button>
    </div>
  </div>
`, (root) => {
  openMenus(root);
  root.querySelectorAll(".context-menu-sub-trigger").forEach((trigger) => trigger.click());
});

export const Shortcuts = story(`
  <p class="type-caption"><code>.context-menu-shortcut</code> aligns key hints to the end of a row.</p>
  <div class="context-menu">
    <div class="context-menu-trigger" style="${triggerStyle}">Right-click for edit actions</div>
    <div class="context-menu-content">
      <button class="context-menu-item" type="button" data-value="undo">Undo <span class="context-menu-shortcut">⌘Z</span></button>
      <button class="context-menu-item" type="button" data-value="redo">Redo <span class="context-menu-shortcut">⇧⌘Z</span></button>
      <div class="context-menu-separator" role="separator"></div>
      <button class="context-menu-checkbox-item" type="button" data-checked aria-checked="true" data-value="wrap">
        <span class="context-menu-indicator">${checkIcon}</span>Wrap lines <span class="context-menu-shortcut">⌘W</span>
      </button>
      <button class="context-menu-radio-item" type="button" data-checked aria-checked="true" data-value="soft">
        <span class="context-menu-indicator">${dotIcon}</span>Soft wrap <span class="context-menu-shortcut">⌥⌘W</span>
      </button>
    </div>
  </div>
`);

const specimenStyle = "display:inline-flex;align-items:center;justify-content:center;min-width:200px;min-height:72px;border:1px dashed var(--border);border-radius:var(--radius);color:var(--muted-foreground);cursor:context-menu;";

const specimen = (label, content) => `
  <section style="display:flex;flex-direction:column;gap:8px;">
    <h3 class="type-caption" style="margin:0;">${label}</h3>
    <div class="context-menu">
      <div class="context-menu-trigger" style="${specimenStyle}">Right-click here</div>
      <div class="context-menu-content">${content}</div>
    </div>
  </section>
`;

const basicContent = `
  <button class="context-menu-item" type="button">First action</button>
  <button class="context-menu-item" type="button">Second action</button>
`;

export const Gallery = story(`
  <p class="type-caption">Each target's menu is opened at its own coordinates on render.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:48px 24px;align-items:start;">
    ${specimen("Default", basicContent)}
    ${specimen("Checked", `
      <button class="context-menu-checkbox-item" type="button" data-checked aria-checked="true">
        <span class="context-menu-indicator">${checkIcon}</span>Enabled
      </button>
      <div class="context-menu-radio-group" role="group" aria-label="Mode">
        <button class="context-menu-radio-item" type="button" data-checked aria-checked="true">
          <span class="context-menu-indicator">${dotIcon}</span>Auto
        </button>
        <button class="context-menu-radio-item" type="button" aria-checked="false">
          <span class="context-menu-indicator">${dotIcon}</span>Manual
        </button>
      </div>
    `)}
    ${specimen("Disabled", `
      <button class="context-menu-item" type="button" data-disabled>Unavailable</button>
      <button class="context-menu-checkbox-item" type="button" data-disabled aria-checked="false">
        <span class="context-menu-indicator">${checkIcon}</span>Disabled
      </button>
      <button class="context-menu-radio-item" type="button" data-disabled aria-checked="false">
        <span class="context-menu-indicator">${dotIcon}</span>Disabled
      </button>
    `)}
    ${specimen("Destructive", `
      <button class="context-menu-item context-menu-item-destructive" type="button">Delete</button>
      <button class="context-menu-item context-menu-item-destructive" type="button">Revoke</button>
    `)}
    ${specimen("Shortcuts", `
      <button class="context-menu-item" type="button">Save <span class="context-menu-shortcut">⌘S</span></button>
      <button class="context-menu-item" type="button">Open <span class="context-menu-shortcut">⌘O</span></button>
    `)}
    ${specimen("Highlighted", `
      <button class="context-menu-item" type="button" data-highlighted>Highlighted item</button>
      <button class="context-menu-item" type="button">Idle item</button>
    `)}
  </div>
`);
