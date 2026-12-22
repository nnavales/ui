export default {
  slug: "combobox",
  when: [
    `Use Combobox to let users search and pick one or more values from a list.`,
    `Use the multiple form when users can apply several filters or tags.`,
  ],
  avoid: [
    `Do not use Combobox for three or fewer fixed options. Use Select or Radio instead.`,
    `Do not change the item list while mounted. Pass a new key to remount.`,
  ],
  minimal: {
    vanilla: `<label class="label" for="framework">Framework</label>
<div class="combobox">
  <input class="input combobox-input" id="framework" type="text" placeholder="Search frameworks...">
  <div class="combobox-content">
    <div class="combobox-list">
      <div class="combobox-item" data-value="react">React</div>
      <div class="combobox-item" data-value="svelte">Svelte</div>
    </div>
  </div>
</div>
<script type="module">
  import { Combobox } from "@nnavales/ui";
  Combobox.init(document);
</script>`,
    react: `import { Combobox, ComboboxItem } from "@nnavales/ui/react";

<Combobox placeholder="Search frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>`,
    svelte: `<script>
  import { Combobox, ComboboxItem } from "@nnavales/ui/svelte";
</script>

<Combobox placeholder="Search frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>`,
  },
  examples: {
    vanilla: [
      [`Multiple with chips`, `<label class="label" for="tags">Frameworks</label>
<div class="combobox" data-multiple>
  <input class="combobox-chips-input" id="tags" type="text" placeholder="Add frameworks...">
  <div class="combobox-content">
    <div class="combobox-list">
      <div class="combobox-item" data-value="react">React</div>
      <div class="combobox-item" data-value="vue">Vue</div>
      <div class="combobox-item" data-value="svelte">Svelte</div>
    </div>
  </div>
</div>
<script type="module">
  import { Combobox } from "@nnavales/ui";
  Combobox.init(document);
</script>`],
      [`Grouped items`, `<label class="label" for="tool">Tool</label>
<div class="combobox">
  <input class="input combobox-input" id="tool" type="text" placeholder="Search tools...">
  <div class="combobox-content">
    <div class="combobox-group">
      <div class="combobox-group-label">Bundlers</div>
      <div class="combobox-item" data-value="vite">Vite</div>
      <div class="combobox-item" data-value="esbuild">esbuild</div>
    </div>
  </div>
</div>
<script type="module">
  import { Combobox } from "@nnavales/ui";
  Combobox.init(document);
</script>`],
    ],
    react: [
      [`Multiple with chips`, `import { Combobox, ComboboxItem } from "@nnavales/ui/react";

<Combobox multiple placeholder="Add frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="vue">Vue</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>`],
      [`Grouped items`, `import { Combobox, ComboboxGroup, ComboboxItem } from "@nnavales/ui/react";

<Combobox placeholder="Search tools...">
  <ComboboxGroup>
    <ComboboxGroupLabel>Bundlers</ComboboxGroupLabel>
    <ComboboxItem value="vite">Vite</ComboboxItem>
    <ComboboxItem value="esbuild">esbuild</ComboboxItem>
  </ComboboxGroup>
</Combobox>`],
    ],
    svelte: [
      [`Multiple with chips`, `<script>
  import { Combobox, ComboboxItem } from "@nnavales/ui/svelte";
</script>

<Combobox multiple placeholder="Add frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="vue">Vue</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>`],
      [`Grouped items`, `<script>
  import { Combobox, ComboboxGroup, ComboboxItem } from "@nnavales/ui/svelte";
</script>

<Combobox placeholder="Search tools...">
  <ComboboxGroup>
    <ComboboxGroupLabel>Bundlers</ComboboxGroupLabel>
    <ComboboxItem value="vite">Vite</ComboboxItem>
    <ComboboxItem value="esbuild">esbuild</ComboboxItem>
  </ComboboxGroup>
</Combobox>`],
    ],
  },
};
