export default {
  slug: "context-menu",
  when: [
    `Use ContextMenu to show actions for the item under the pointer on right-click.`,
    `Use it for secondary actions on files, rows, or canvas items.`,
  ],
  avoid: [
    `Do not hide the only way to complete a task in ContextMenu. Provide a visible control too.`,
    `Do not use ContextMenu for primary page navigation.`,
  ],
  minimal: {
    vanilla: `<div class="context-menu">
  <div class="context-menu-trigger">Right-click this area</div>
  <div class="context-menu-content">
    <button class="context-menu-item" type="button" data-value="open">Open</button>
    <button class="context-menu-item" type="button" data-value="duplicate">Duplicate</button>
    <div class="context-menu-separator" role="separator"></div>
    <button class="context-menu-item context-menu-item-destructive" type="button" data-value="delete">Delete</button>
  </div>
</div>
<script type="module">
  import { ContextMenu } from "@nnavales/ui";
  ContextMenu.init(document);
</script>`,
    react: `import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@nnavales/ui/react";

<ContextMenu trigger={<div>Right-click this area</div>}>
  <ContextMenuItem value="open">Open</ContextMenuItem>
  <ContextMenuItem value="duplicate">Duplicate</ContextMenuItem>
  <ContextMenuSeparator />
  <ContextMenuItem value="delete" destructive>Delete</ContextMenuItem>
</ContextMenu>`,
    svelte: `<script>
  import {
    ContextMenu,
    ContextMenuItem,
    ContextMenuSeparator,
  } from "@nnavales/ui/svelte";
</script>

<ContextMenu>
  {#snippet trigger()}<div>Right-click this area</div>{/snippet}
  <ContextMenuItem value="open">Open</ContextMenuItem>
  <ContextMenuItem value="duplicate">Duplicate</ContextMenuItem>
  <ContextMenuSeparator />
  <ContextMenuItem value="delete" destructive>Delete</ContextMenuItem>
</ContextMenu>`,
  },
  examples: {
    vanilla: [
      [`Label and shortcut`, `<div class="context-menu">
  <div class="context-menu-trigger">Right-click this row</div>
  <div class="context-menu-content">
    <div class="context-menu-label">Document</div>
    <button class="context-menu-item" type="button" data-value="copy-link">Copy link</button>
    <button class="context-menu-item" type="button" data-value="rename">Rename</button>
  </div>
</div>
<script type="module">
  import { ContextMenu } from "@nnavales/ui";
  ContextMenu.init(document);
</script>`],
      [`Checkbox item`, `<div class="context-menu">
  <div class="context-menu-trigger">Right-click the canvas</div>
  <div class="context-menu-content">
    <button class="context-menu-checkbox-item" type="button" aria-checked="true" data-value="grid">Show grid</button>
    <button class="context-menu-checkbox-item" type="button" data-value="rulers">Show rulers</button>
  </div>
</div>
<script type="module">
  import { ContextMenu } from "@nnavales/ui";
  ContextMenu.init(document);
</script>`],
    ],
    react: [
      [`Label and shortcut`, `import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuShortcut,
} from "@nnavales/ui/react";

<ContextMenu trigger={<div>Right-click this row</div>}>
  <ContextMenuLabel>Document</ContextMenuLabel>
  <ContextMenuItem value="copy-link">
    Copy link <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
  </ContextMenuItem>
  <ContextMenuItem value="rename">Rename</ContextMenuItem>
</ContextMenu>`],
      [`Checkbox item`, `import { ContextMenu, ContextMenuCheckboxItem } from "@nnavales/ui/react";

<ContextMenu trigger={<div>Right-click the canvas</div>}>
  <ContextMenuCheckboxItem value="grid" defaultChecked>Show grid</ContextMenuCheckboxItem>
  <ContextMenuCheckboxItem value="rulers">Show rulers</ContextMenuCheckboxItem>
</ContextMenu>`],
    ],
    svelte: [
      [`Label and shortcut`, `<script>
  import {
    ContextMenu,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuShortcut,
  } from "@nnavales/ui/svelte";
</script>

<ContextMenu>
  {#snippet trigger()}<div>Right-click this row</div>{/snippet}
  <ContextMenuLabel>Document</ContextMenuLabel>
  <ContextMenuItem value="copy-link">
    Copy link <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
  </ContextMenuItem>
  <ContextMenuItem value="rename">Rename</ContextMenuItem>
</ContextMenu>`],
      [`Checkbox item`, `<script>
  import { ContextMenu, ContextMenuCheckboxItem } from "@nnavales/ui/svelte";
</script>

<ContextMenu>
  {#snippet trigger()}<div>Right-click the canvas</div>{/snippet}
  <ContextMenuCheckboxItem value="grid" defaultChecked>Show grid</ContextMenuCheckboxItem>
  <ContextMenuCheckboxItem value="rulers">Show rulers</ContextMenuCheckboxItem>
</ContextMenu>`],
    ],
  },
};
