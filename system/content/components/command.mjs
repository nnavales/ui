export default {
  slug: "command",
  when: [
    `Use Command to give users a searchable list of actions or destinations.`,
    `Place it inside a Modal or Dialog for a command palette opened from a shortcut.`,
  ],
  avoid: [
    `Do not use Command as a primary navigation menu. Use NavigationMenu or Sidebar instead.`,
    `Do not use Command for a single action button.`,
  ],
  minimal: {
    vanilla: `<div class="command">
  <div class="command-search">
    <input class="command-input" type="text" placeholder="Type a command..." aria-label="Command">
  </div>
  <div class="command-list">
    <div class="command-group">
      <div class="command-label">File</div>
      <button class="command-item" type="button" data-value="new-file">New file</button>
      <button class="command-item" type="button" data-value="save-file">Save file</button>
    </div>
  </div>
</div>
<script type="module">
  import { Command } from "@nnavales/ui";
  Command.init(document);
</script>`,
    react: `import { Command } from "@nnavales/ui/react";

<Command
  placeholder="Type a command..."
  items={[
    { value: "new-file", label: "New file" },
    { value: "save-file", label: "Save file" },
  ]}
/>`,
    svelte: `<script>
  import { Command } from "@nnavales/ui/svelte";
</script>

<Command
  placeholder="Type a command..."
  items={[
    { value: "new-file", label: "New file" },
    { value: "save-file", label: "Save file" },
  ]}
/>`,
  },
  examples: {
    vanilla: [
      [`Grouped commands`, `<div class="command">
  <div class="command-search">
    <input class="command-input" type="text" placeholder="Type a command..." aria-label="Command">
  </div>
  <div class="command-list">
    <div class="command-group">
      <div class="command-label">File</div>
      <button class="command-item" type="button" data-value="new-file">New file</button>
    </div>
    <div class="command-group">
      <div class="command-label">View</div>
      <button class="command-item" type="button" data-value="toggle-sidebar">Toggle sidebar</button>
    </div>
  </div>
  <div class="command-footer"><span class="command-footer-hint">Esc to close</span></div>
</div>
<script type="module">
  import { Command } from "@nnavales/ui";
  Command.init(document);
</script>`],
      [`Empty state text`, `<div class="command">
  <div class="command-search">
    <input class="command-input" type="text" placeholder="Search actions..." aria-label="Command">
  </div>
  <div class="command-list">
    <div class="command-empty" data-empty-text="No matching actions.">No matching actions.</div>
  </div>
</div>
<script type="module">
  import { Command } from "@nnavales/ui";
  Command.init(document);
</script>`],
    ],
    react: [
      [`Action handler`, `import { Command } from "@nnavales/ui/react";

<Command
  placeholder="Type a command..."
  groups={[
    { label: "File", items: [{ value: "new-file", label: "New file" }] },
    { label: "View", items: [{ value: "toggle-sidebar", label: "Toggle sidebar" }] },
  ]}
  onAction={(detail) => console.log(detail.value)}
/>`],
      [`Empty state text`, `import { Command } from "@nnavales/ui/react";

<Command
  placeholder="Search actions..."
  emptyText="No matching actions."
  items={[]}
/>`],
    ],
    svelte: [
      [`Grouped commands`, `<script>
  import { Command } from "@nnavales/ui/svelte";
</script>

<Command
  placeholder="Type a command..."
  groups={[
    { label: "File", items: [{ value: "new-file", label: "New file" }] },
    { label: "View", items: [{ value: "toggle-sidebar", label: "Toggle sidebar" }] },
  ]}
  onAction={(detail) => console.log(detail.value)}
/>`],
      [`Empty state text`, `<script>
  import { Command } from "@nnavales/ui/svelte";
</script>

<Command
  placeholder="Search actions..."
  emptyText="No matching actions."
  items={[]}
/>`],
    ],
  },
};
