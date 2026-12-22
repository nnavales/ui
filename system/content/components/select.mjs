export default {
  slug: "select",
  when: [
    `Use Select to let users pick one value from a list of five or more options.`,
    `Use the searchable form when the list is long or grouped.`,
  ],
  avoid: [
    `Do not use Select for two or three options. Use Radio or ToggleGroup instead.`,
    `Do not change items or groups while mounted. Pass a new key to remount.`,
  ],
  minimal: {
    vanilla: `<label class="label" for="fruit">Fruit</label>
<div class="select">
  <span class="select-value" data-placeholder>Select a fruit</span>
  <div class="select-group">
    <button class="select-item" type="button" data-value="apple">Apple</button>
    <button class="select-item" type="button" data-value="banana">Banana</button>
  </div>
</div>
<script type="module">
  import { Select } from "@nnavales/ui";
  Select.init(document);
</script>`,
    react: `import { Select } from "@nnavales/ui/react";

<Select
  placeholder="Select a fruit"
  items={[
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
  ]}
/>`,
    svelte: `<script>
  import { Select } from "@nnavales/ui/svelte";
</script>

<Select
  placeholder="Select a fruit"
  items={[
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
  ]}
/>`,
  },
  examples: {
    vanilla: [
      [`Grouped searchable select`, `<p class="label">Fruit</p>
<div class="select">
  <span class="select-value" data-placeholder>Select a fruit</span>
  <div class="select-search">
    <input class="input" type="search" placeholder="Search...">
  </div>
  <div class="select-group">
    <div class="select-group-label">Tropical</div>
    <button class="select-item" type="button" data-value="mango">Mango</button>
    <button class="select-item" type="button" data-value="papaya">Papaya</button>
  </div>
  <div class="select-group">
    <div class="select-group-label">Berries</div>
    <button class="select-item" type="button" data-value="blueberry">Blueberry</button>
  </div>
</div>
<script type="module">
  import { Select } from "@nnavales/ui";
  Select.init(document);
</script>`],
      [`Invalid select`, `<label class="label" for="role">Role</label>
<div class="select" aria-invalid="true">
  <span class="select-value" data-placeholder>Choose a role</span>
  <div class="select-group">
    <button class="select-item" type="button" data-value="admin">Admin</button>
    <button class="select-item" type="button" data-value="member">Member</button>
  </div>
</div>
<script type="module">
  import { Select } from "@nnavales/ui";
  Select.init(document);
</script>`],
    ],
    react: [
      [`Grouped searchable select`, `import { Select } from "@nnavales/ui/react";

<Select
  label="Fruit"
  searchable
  placeholder="Select a fruit"
  groups={[
    { label: "Tropical", items: [{ value: "mango", label: "Mango" }, { value: "papaya", label: "Papaya" }] },
    { label: "Berries", items: [{ value: "blueberry", label: "Blueberry" }] },
  ]}
/>`],
      [`Invalid select`, `import { Select } from "@nnavales/ui/react";

<Select
  label="Role"
  placeholder="Choose a role"
  invalid
  items={[
    { value: "admin", label: "Admin" },
    { value: "member", label: "Member" },
  ]}
/>`],
    ],
    svelte: [
      [`Grouped searchable select`, `<script>
  import { Select } from "@nnavales/ui/svelte";
</script>

<Select
  label="Fruit"
  searchable
  placeholder="Select a fruit"
  groups={[
    { label: "Tropical", items: [{ value: "mango", label: "Mango" }, { value: "papaya", label: "Papaya" }] },
    { label: "Berries", items: [{ value: "blueberry", label: "Blueberry" }] },
  ]}
/>`],
      [`Invalid select`, `<script>
  import { Select } from "@nnavales/ui/svelte";
</script>

<Select
  label="Role"
  placeholder="Choose a role"
  invalid
  items={[
    { value: "admin", label: "Admin" },
    { value: "member", label: "Member" },
  ]}
/>`],
    ],
  },
};
