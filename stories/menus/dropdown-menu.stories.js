import { DropdownMenu } from "ui-library";
const checkIcon = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>`;
const dotIcon = `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor" /></svg>`;

const hostsByStory = new Map();

const findAll = (root, selector) => [
  ...(root.matches?.(selector) ? [root] : []),
  ...root.querySelectorAll(selector),
];

const openMenus = (root) => {
  root.querySelectorAll(".dropdown-menu-trigger").forEach((trigger) => trigger.click());
};

const story = (markup, interact = openMenus) => ({
  render: (_args, { id }) => {
    const root = document.createElement("div");
    root.innerHTML = markup;
    hostsByStory.set(id, findAll(root, ".dropdown-menu"));
    DropdownMenu.init(root);
    interact(root);
    return root;
  },
});

export default {
  title: "Menus/DropdownMenu",
  parameters: { layout: "padded" },
  beforeEach: ({ id }) => () => {
    const hosts = hostsByStory.get(id);
    if (!hosts) return;
    hosts.forEach((host) => DropdownMenu.destroy(host));
    hostsByStory.delete(id);
  },
};

export const Default = story(`
  <p class="type-caption">Click the trigger to toggle. The flyout is shown open for inspection.</p>
  <div class="dropdown-menu" data-align="start">
    <button class="btn dropdown-menu-trigger" type="button">Open menu</button>
    <div class="dropdown-menu-content">
      <div class="dropdown-menu-label">Account</div>
      <button class="dropdown-menu-item" type="button" data-value="profile">Profile</button>
      <button class="dropdown-menu-item" type="button" data-value="settings">Settings</button>
      <div class="dropdown-menu-separator" role="separator"></div>
      <button class="dropdown-menu-item" type="button" data-value="help">Help center</button>
    </div>
  </div>
`);

export const CheckboxAndRadio = story(`
  <p class="type-caption">Checkboxes toggle independently; radio items are scoped to <code>.dropdown-menu-radio-group</code>.</p>
  <div class="dropdown-menu" data-align="start">
    <button class="btn dropdown-menu-trigger" type="button">Preferences</button>
    <div class="dropdown-menu-content">
      <div class="dropdown-menu-label">Options</div>
      <button class="dropdown-menu-checkbox-item" type="button" data-checked aria-checked="true" data-value="compact">
        <span class="dropdown-menu-indicator">${checkIcon}</span>Compact density
      </button>
      <button class="dropdown-menu-checkbox-item" type="button" aria-checked="false" data-value="motion">
        <span class="dropdown-menu-indicator">${checkIcon}</span>Reduce motion
      </button>
      <div class="dropdown-menu-separator" role="separator"></div>
      <div class="dropdown-menu-label">Theme</div>
      <div class="dropdown-menu-radio-group" role="group" aria-label="Theme">
        <button class="dropdown-menu-radio-item" type="button" data-checked aria-checked="true" data-value="dark">
          <span class="dropdown-menu-indicator">${dotIcon}</span>Dark
        </button>
        <button class="dropdown-menu-radio-item" type="button" aria-checked="false" data-value="light">
          <span class="dropdown-menu-indicator">${dotIcon}</span>Light
        </button>
        <button class="dropdown-menu-radio-item" type="button" aria-checked="false" data-value="system">
          <span class="dropdown-menu-indicator">${dotIcon}</span>System
        </button>
      </div>
    </div>
  </div>
`);

export const Disabled = story(`
  <p class="type-caption">Items with <code>data-disabled</code> cannot be activated.</p>
  <div class="dropdown-menu" data-align="start">
    <button class="btn dropdown-menu-trigger" type="button">Permissions</button>
    <div class="dropdown-menu-content">
      <div class="dropdown-menu-label">Team access</div>
      <button class="dropdown-menu-item" type="button" data-value="viewer">Viewer</button>
      <button class="dropdown-menu-item" type="button" data-value="editor">Editor</button>
      <button class="dropdown-menu-item" type="button" data-disabled data-value="owner">Owner</button>
      <div class="dropdown-menu-separator" role="separator"></div>
      <button class="dropdown-menu-checkbox-item" type="button" data-checked aria-checked="true" data-value="notify">
        <span class="dropdown-menu-indicator">${checkIcon}</span>Notify me
      </button>
      <button class="dropdown-menu-checkbox-item" type="button" data-disabled aria-checked="false" data-value="digest">
        <span class="dropdown-menu-indicator">${checkIcon}</span>Daily digest
      </button>
      <div class="dropdown-menu-radio-group" role="group" aria-label="Visibility">
        <button class="dropdown-menu-radio-item" type="button" data-checked aria-checked="true" data-value="public">
          <span class="dropdown-menu-indicator">${dotIcon}</span>Public
        </button>
        <button class="dropdown-menu-radio-item" type="button" data-disabled aria-checked="false" data-value="private">
          <span class="dropdown-menu-indicator">${dotIcon}</span>Private
        </button>
      </div>
    </div>
  </div>
`);

export const Destructive = story(`
  <p class="type-caption"><code>.dropdown-menu-item-destructive</code> marks irreversible actions.</p>
  <div class="dropdown-menu" data-align="start">
    <button class="btn dropdown-menu-trigger" type="button">Project actions</button>
    <div class="dropdown-menu-content">
      <button class="dropdown-menu-item" type="button" data-value="rename">Rename</button>
      <button class="dropdown-menu-item" type="button" data-value="archive">Archive</button>
      <div class="dropdown-menu-separator" role="separator"></div>
      <button class="dropdown-menu-item dropdown-menu-item-destructive" type="button" data-value="delete">
        Delete project
      </button>
      <button class="dropdown-menu-item dropdown-menu-item-destructive" type="button" data-value="revoke">
        Revoke access <span class="dropdown-menu-shortcut">⌫</span>
      </button>
    </div>
  </div>
`);

export const Submenu = story(`
  <p class="type-caption">Hover or click the sub-trigger to open the nested menu.</p>
  <div class="dropdown-menu" data-align="start">
    <button class="btn dropdown-menu-trigger" type="button">Share</button>
    <div class="dropdown-menu-content">
      <div class="dropdown-menu-label">Share with</div>
      <div class="dropdown-menu-sub">
        <button class="dropdown-menu-sub-trigger" type="button">Invite people</button>
        <div class="dropdown-menu-sub-content">
          <button class="dropdown-menu-item" type="button" data-value="email">By email</button>
          <button class="dropdown-menu-item" type="button" data-value="link">Create link</button>
          <div class="dropdown-menu-separator" role="separator"></div>
          <button class="dropdown-menu-item" type="button" data-disabled data-value="contacts">Import contacts</button>
        </div>
      </div>
      <button class="dropdown-menu-item" type="button" data-value="copy">
        Copy link <span class="dropdown-menu-shortcut">⌘L</span>
      </button>
    </div>
  </div>
`, (root) => {
  openMenus(root);
  root.querySelectorAll(".dropdown-menu-sub-trigger").forEach((trigger) => trigger.click());
});

export const Shortcuts = story(`
  <p class="type-caption"><code>.dropdown-menu-shortcut</code> aligns key hints to the end of a row.</p>
  <div class="dropdown-menu" data-align="start">
    <button class="btn dropdown-menu-trigger" type="button">Edit</button>
    <div class="dropdown-menu-content">
      <button class="dropdown-menu-item" type="button" data-value="undo">Undo <span class="dropdown-menu-shortcut">⌘Z</span></button>
      <button class="dropdown-menu-item" type="button" data-value="redo">Redo <span class="dropdown-menu-shortcut">⇧⌘Z</span></button>
      <div class="dropdown-menu-separator" role="separator"></div>
      <button class="dropdown-menu-checkbox-item" type="button" data-checked aria-checked="true" data-value="wrap">
        <span class="dropdown-menu-indicator">${checkIcon}</span>Wrap lines <span class="dropdown-menu-shortcut">⌘W</span>
      </button>
      <button class="dropdown-menu-radio-item" type="button" data-checked aria-checked="true" data-value="soft">
        <span class="dropdown-menu-indicator">${dotIcon}</span>Soft wrap <span class="dropdown-menu-shortcut">⌥⌘W</span>
      </button>
    </div>
  </div>
`);

const specimen = (label, content, align = "start") => `
  <section style="display:flex;flex-direction:column;gap:8px;">
    <h3 class="type-caption" style="margin:0;">${label}</h3>
    <div class="dropdown-menu" data-align="${align}">
      <button class="btn dropdown-menu-trigger" type="button">${label}</button>
      <div class="dropdown-menu-content">${content}</div>
    </div>
  </section>
`;

const basicContent = `
  <button class="dropdown-menu-item" type="button">First action</button>
  <button class="dropdown-menu-item" type="button">Second action</button>
`;

export const Gallery = story(`
  <p class="type-caption">Flyouts are shown open; <code>data-align</code> drives placement on <code>init()</code>.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:48px 24px;align-items:start;">
    ${specimen("Default", basicContent)}
    ${specimen("Checked", `
      <button class="dropdown-menu-checkbox-item" type="button" data-checked aria-checked="true">
        <span class="dropdown-menu-indicator">${checkIcon}</span>Enabled
      </button>
      <div class="dropdown-menu-radio-group" role="group" aria-label="Mode">
        <button class="dropdown-menu-radio-item" type="button" data-checked aria-checked="true">
          <span class="dropdown-menu-indicator">${dotIcon}</span>Auto
        </button>
        <button class="dropdown-menu-radio-item" type="button" aria-checked="false">
          <span class="dropdown-menu-indicator">${dotIcon}</span>Manual
        </button>
      </div>
    `)}
    ${specimen("Disabled", `
      <button class="dropdown-menu-item" type="button" data-disabled>Unavailable</button>
      <button class="dropdown-menu-checkbox-item" type="button" data-disabled aria-checked="false">
        <span class="dropdown-menu-indicator">${checkIcon}</span>Disabled
      </button>
      <button class="dropdown-menu-radio-item" type="button" data-disabled aria-checked="false">
        <span class="dropdown-menu-indicator">${dotIcon}</span>Disabled
      </button>
    `)}
    ${specimen("Destructive", `
      <button class="dropdown-menu-item dropdown-menu-item-destructive" type="button">Delete</button>
      <button class="dropdown-menu-item dropdown-menu-item-destructive" type="button">Revoke</button>
    `)}
    ${specimen("Shortcuts", `
      <button class="dropdown-menu-item" type="button">Save <span class="dropdown-menu-shortcut">⌘S</span></button>
      <button class="dropdown-menu-item" type="button">Open <span class="dropdown-menu-shortcut">⌘O</span></button>
    `)}
    ${specimen("Highlighted", `
      <button class="dropdown-menu-item" type="button" data-highlighted>Highlighted item</button>
      <button class="dropdown-menu-item" type="button">Idle item</button>
    `)}
    ${specimen("Align start", basicContent, "start")}
    ${specimen("Align center", basicContent, "center")}
    ${specimen("Align end", basicContent, "end")}
  </div>
`);
