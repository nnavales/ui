import { Menubar } from "ui-library";
const checkIcon = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>`;
const dotIcon = `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor" /></svg>`;

const hostsByStory = new Map();

const findAll = (root, selector) => [
  ...(root.matches?.(selector) ? [root] : []),
  ...root.querySelectorAll(selector),
];

const openMenus = (root) => {
  findAll(root, ".menubar").forEach((bar) => {
    bar.querySelector(".menubar-trigger")?.click();
  });
};

const story = (markup, interact = openMenus) => ({
  render: (_args, { id }) => {
    const root = document.createElement("div");
    root.innerHTML = markup;
    hostsByStory.set(id, findAll(root, ".menubar"));
    Menubar.init(root);
    interact(root);
    return root;
  },
});

export default {
  title: "Menus/Menubar",
  parameters: { layout: "padded" },
  beforeEach: ({ id }) => () => {
    const hosts = hostsByStory.get(id);
    if (!hosts) return;
    hosts.forEach((host) => Menubar.destroy(host));
    hostsByStory.delete(id);
  },
};

export const Default = story(`
  <p class="type-caption">Click a top-level trigger to open its menu. The first menu is shown open here.</p>
  <div class="menubar">
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">File</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="new">New document</button>
        <button class="menubar-item" type="button" data-value="open">Open…</button>
        <div class="menubar-separator" role="separator"></div>
        <button class="menubar-item" type="button" data-value="save">Save <span class="menubar-shortcut">⌘S</span></button>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Edit</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="undo">Undo</button>
        <button class="menubar-item" type="button" data-value="redo">Redo</button>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Help</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="docs">Documentation</button>
      </div>
    </div>
  </div>
`);

export const CheckboxAndRadio = story(`
  <p class="type-caption">Checks toggle independently; radios are grouped by <code>.menubar-radio-group</code>.</p>
  <div class="menubar">
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">View</button>
      <div class="menubar-content">
        <div class="menubar-label">Panels</div>
        <button class="menubar-checkbox-item" type="button" data-checked aria-checked="true" data-value="sidebar">
          <span class="menubar-indicator">${checkIcon}</span>Sidebar
        </button>
        <button class="menubar-checkbox-item" type="button" aria-checked="false" data-value="statusbar">
          <span class="menubar-indicator">${checkIcon}</span>Status bar
        </button>
        <div class="menubar-separator" role="separator"></div>
        <div class="menubar-label">Layout</div>
        <div class="menubar-radio-group" role="group" aria-label="Layout">
          <button class="menubar-radio-item" type="button" data-checked aria-checked="true" data-value="comfortable">
            <span class="menubar-indicator">${dotIcon}</span>Comfortable
          </button>
          <button class="menubar-radio-item" type="button" aria-checked="false" data-value="compact">
            <span class="menubar-indicator">${dotIcon}</span>Compact
          </button>
        </div>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">File</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="save">Save</button>
      </div>
    </div>
  </div>
`);

export const Disabled = story(`
  <p class="type-caption">Items with <code>data-disabled</code> are skipped by activation and keyboard navigation.</p>
  <div class="menubar">
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">File</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="new">New</button>
        <button class="menubar-item" type="button" data-disabled data-value="import">Import…</button>
        <div class="menubar-separator" role="separator"></div>
        <button class="menubar-checkbox-item" type="button" data-checked aria-checked="true" data-value="autosave">
          <span class="menubar-indicator">${checkIcon}</span>Autosave
        </button>
        <button class="menubar-checkbox-item" type="button" data-disabled aria-checked="false" data-value="backup">
          <span class="menubar-indicator">${checkIcon}</span>Backup
        </button>
        <div class="menubar-radio-group" role="group" aria-label="Format">
          <button class="menubar-radio-item" type="button" data-checked aria-checked="true" data-value="json">
            <span class="menubar-indicator">${dotIcon}</span>JSON
          </button>
          <button class="menubar-radio-item" type="button" data-disabled aria-checked="false" data-value="yaml">
            <span class="menubar-indicator">${dotIcon}</span>YAML
          </button>
        </div>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Edit</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="undo">Undo</button>
      </div>
    </div>
  </div>
`);

export const Destructive = story(`
  <p class="type-caption"><code>.menubar-item-destructive</code> marks irreversible actions.</p>
  <div class="menubar">
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Project</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="rename">Rename</button>
        <button class="menubar-item" type="button" data-value="archive">Archive</button>
        <div class="menubar-separator" role="separator"></div>
        <button class="menubar-item menubar-item-destructive" type="button" data-value="delete">Delete project</button>
        <button class="menubar-item menubar-item-destructive" type="button" data-value="revoke">
          Revoke access <span class="menubar-shortcut">⌫</span>
        </button>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Help</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="docs">Documentation</button>
      </div>
    </div>
  </div>
`);

export const Submenu = story(`
  <p class="type-caption">Hover or click the sub-trigger to open the nested menu.</p>
  <div class="menubar">
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">File</button>
      <div class="menubar-content">
        <div class="menubar-label">New</div>
        <div class="menubar-sub">
          <button class="menubar-sub-trigger" type="button">New from template</button>
          <div class="menubar-sub-content">
            <button class="menubar-item" type="button" data-value="blank">Blank</button>
            <button class="menubar-item" type="button" data-value="report">Report</button>
            <div class="menubar-separator" role="separator"></div>
            <button class="menubar-item" type="button" data-disabled data-value="imported">Imported…</button>
          </div>
        </div>
        <button class="menubar-item" type="button" data-value="save">Save <span class="menubar-shortcut">⌘S</span></button>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Edit</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="undo">Undo</button>
      </div>
    </div>
  </div>
`, (root) => {
  openMenus(root);
  root.querySelectorAll(".menubar-sub-trigger").forEach((trigger) => trigger.click());
});

export const Shortcuts = story(`
  <p class="type-caption"><code>.menubar-shortcut</code> aligns key hints to the end of a row.</p>
  <div class="menubar">
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Edit</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="undo">Undo <span class="menubar-shortcut">⌘Z</span></button>
        <button class="menubar-item" type="button" data-value="redo">Redo <span class="menubar-shortcut">⇧⌘Z</span></button>
        <div class="menubar-separator" role="separator"></div>
        <button class="menubar-checkbox-item" type="button" data-checked aria-checked="true" data-value="wrap">
          <span class="menubar-indicator">${checkIcon}</span>Wrap lines <span class="menubar-shortcut">⌘W</span>
        </button>
        <button class="menubar-radio-item" type="button" data-checked aria-checked="true" data-value="soft">
          <span class="menubar-indicator">${dotIcon}</span>Soft wrap <span class="menubar-shortcut">⌥⌘W</span>
        </button>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">File</button>
      <div class="menubar-content">
        <button class="menubar-item" type="button" data-value="save">Save <span class="menubar-shortcut">⌘S</span></button>
      </div>
    </div>
  </div>
`);

const specimen = (label, content) => `
  <section style="display:flex;flex-direction:column;gap:8px;">
    <h3 class="type-caption" style="margin:0;">${label}</h3>
    <div class="menubar">
      <div class="menubar-menu">
        <button class="menubar-trigger" type="button">${label}</button>
        <div class="menubar-content">${content}</div>
      </div>
      <div class="menubar-menu">
        <button class="menubar-trigger" type="button">More</button>
        <div class="menubar-content">
          <button class="menubar-item" type="button">Secondary action</button>
        </div>
      </div>
    </div>
  </section>
`;

const basicContent = `
  <button class="menubar-item" type="button">First action</button>
  <button class="menubar-item" type="button">Second action</button>
`;

export const Gallery = story(`
  <p class="type-caption">One flyout per bar is shown open; use arrow keys to move between triggers.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:48px 24px;align-items:start;">
    ${specimen("Default", basicContent)}
    ${specimen("Checked", `
      <button class="menubar-checkbox-item" type="button" data-checked aria-checked="true">
        <span class="menubar-indicator">${checkIcon}</span>Enabled
      </button>
      <div class="menubar-radio-group" role="group" aria-label="Mode">
        <button class="menubar-radio-item" type="button" data-checked aria-checked="true">
          <span class="menubar-indicator">${dotIcon}</span>Auto
        </button>
        <button class="menubar-radio-item" type="button" aria-checked="false">
          <span class="menubar-indicator">${dotIcon}</span>Manual
        </button>
      </div>
    `)}
    ${specimen("Disabled", `
      <button class="menubar-item" type="button" data-disabled>Unavailable</button>
      <button class="menubar-checkbox-item" type="button" data-disabled aria-checked="false">
        <span class="menubar-indicator">${checkIcon}</span>Disabled
      </button>
      <button class="menubar-radio-item" type="button" data-disabled aria-checked="false">
        <span class="menubar-indicator">${dotIcon}</span>Disabled
      </button>
    `)}
    ${specimen("Destructive", `
      <button class="menubar-item menubar-item-destructive" type="button">Delete</button>
      <button class="menubar-item menubar-item-destructive" type="button">Revoke</button>
    `)}
    ${specimen("Shortcuts", `
      <button class="menubar-item" type="button">Save <span class="menubar-shortcut">⌘S</span></button>
      <button class="menubar-item" type="button">Open <span class="menubar-shortcut">⌘O</span></button>
    `)}
    ${specimen("Highlighted", `
      <button class="menubar-item" type="button" data-highlighted>Highlighted item</button>
      <button class="menubar-item" type="button">Idle item</button>
    `)}
  </div>
`);
