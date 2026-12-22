export default {
  slug: "dropdown-menu",
  when: [
    `Use DropdownMenu to show a list of actions from a trigger button.`,
    `Use it for row actions, account menus, and view options.`,
  ],
  avoid: [
    `Do not use DropdownMenu for navigation links in a page header. Use NavigationMenu instead.`,
    `Do not hide required form fields inside a menu.`,
  ],
  minimal: {
    vanilla: `<div class="dropdown-menu">
  <button class="btn dropdown-menu-trigger" type="button">Actions</button>
  <div class="dropdown-menu-content">
    <button class="dropdown-menu-item" type="button" data-value="edit">Edit</button>
    <button class="dropdown-menu-item" type="button" data-value="duplicate">Duplicate</button>
    <div class="dropdown-menu-separator" role="separator"></div>
    <button class="dropdown-menu-item dropdown-menu-item-destructive" type="button" data-value="delete">Delete</button>
  </div>
</div>
<script type="module">
  import { DropdownMenu } from "@nnavales/ui";
  DropdownMenu.init(document);
</script>`,
    react: `import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@nnavales/ui/react";

<DropdownMenu trigger={<Button>Actions</Button>}>
  <DropdownMenuItem value="edit">Edit</DropdownMenuItem>
  <DropdownMenuItem value="duplicate">Duplicate</DropdownMenuItem>
  <DropdownMenuSeparator />
  <DropdownMenuItem value="delete" destructive>Delete</DropdownMenuItem>
</DropdownMenu>`,
    svelte: `<script>
  import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@nnavales/ui/svelte";
</script>

<DropdownMenu>
  {#snippet trigger()}<Button>Actions</Button>{/snippet}
  <DropdownMenuItem value="edit">Edit</DropdownMenuItem>
  <DropdownMenuItem value="duplicate">Duplicate</DropdownMenuItem>
  <DropdownMenuSeparator />
  <DropdownMenuItem value="delete" destructive>Delete</DropdownMenuItem>
</DropdownMenu>`,
  },
  examples: {
    vanilla: [
      [`Checkbox and radio items`, `<div class="dropdown-menu">
  <button class="btn dropdown-menu-trigger" type="button">View</button>
  <div class="dropdown-menu-content">
    <div class="dropdown-menu-label">Display</div>
    <button class="dropdown-menu-checkbox-item" type="button" aria-checked="true" data-value="compact">Compact density</button>
    <div class="dropdown-menu-separator" role="separator"></div>
    <div class="dropdown-menu-radio-group" role="group" aria-label="Theme">
      <button class="dropdown-menu-radio-item" type="button" aria-checked="true" data-value="dark">Dark</button>
      <button class="dropdown-menu-radio-item" type="button" aria-checked="false" data-value="light">Light</button>
    </div>
  </div>
</div>
<script type="module">
  import { DropdownMenu } from "@nnavales/ui";
  DropdownMenu.init(document);
</script>`],
      [`End aligned menu`, `<div class="dropdown-menu" data-align="end">
  <button class="btn dropdown-menu-trigger" type="button">Account</button>
  <div class="dropdown-menu-content">
    <button class="dropdown-menu-item" type="button" data-value="profile">Profile</button>
    <button class="dropdown-menu-item" type="button" data-value="signout">Sign out</button>
  </div>
</div>
<script type="module">
  import { DropdownMenu } from "@nnavales/ui";
  DropdownMenu.init(document);
</script>`],
    ],
    react: [
      [`Checkbox and radio items`, `import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@nnavales/ui/react";

<DropdownMenu trigger={<Button>View</Button>}>
  <DropdownMenuLabel>Display</DropdownMenuLabel>
  <DropdownMenuCheckboxItem value="compact" defaultChecked>Compact density</DropdownMenuCheckboxItem>
  <DropdownMenuSeparator />
  <DropdownMenuRadioGroup>
    <DropdownMenuRadioItem value="dark" defaultChecked>Dark</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenu>`],
      [`End aligned menu`, `import { Button, DropdownMenu, DropdownMenuItem } from "@nnavales/ui/react";

<DropdownMenu align="end" trigger={<Button>Account</Button>}>
  <DropdownMenuItem value="profile">Profile</DropdownMenuItem>
  <DropdownMenuItem value="signout">Sign out</DropdownMenuItem>
</DropdownMenu>`],
    ],
    svelte: [
      [`Checkbox and radio items`, `<script>
  import {
    Button,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
  } from "@nnavales/ui/svelte";
</script>

<DropdownMenu>
  {#snippet trigger()}<Button>View</Button>{/snippet}
  <DropdownMenuLabel>Display</DropdownMenuLabel>
  <DropdownMenuCheckboxItem value="compact" defaultChecked>Compact density</DropdownMenuCheckboxItem>
  <DropdownMenuSeparator />
  <DropdownMenuRadioGroup>
    <DropdownMenuRadioItem value="dark" defaultChecked>Dark</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenu>`],
      [`End aligned menu`, `<script>
  import { Button, DropdownMenu, DropdownMenuItem } from "@nnavales/ui/svelte";
</script>

<DropdownMenu align="end">
  {#snippet trigger()}<Button>Account</Button>{/snippet}
  <DropdownMenuItem value="profile">Profile</DropdownMenuItem>
  <DropdownMenuItem value="signout">Sign out</DropdownMenuItem>
</DropdownMenu>`],
    ],
  },
};
