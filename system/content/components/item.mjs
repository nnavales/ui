export default {
  slug: "item",
  when: [
    `Use Item to show a row with media, title, description, and actions.`,
    `Use the link form when the row opens a detail view.`,
  ],
  avoid: [
    `Do not use Item for a selectable list option. Use a listbox or Select instead.`,
    `Do not pack more than one primary action into a row.`,
  ],
  minimal: {
    vanilla: `<div class="item">
  <span class="item-media" aria-hidden="true">A</span>
  <p class="item-title">Deploy finished</p>
  <p class="item-description">Build 482 passed all checks.</p>
  <div class="item-actions">
    <button class="btn btn-icon btn-ghost" type="button" aria-label="More actions">...</button>
  </div>
</div>`,
    react: `import { Button, Item } from "@nnavales/ui/react";

<Item
  icon="A"
  title="Deploy finished"
  description="Build 482 passed all checks."
  actions={<Button variant="ghost" icon aria-label="More actions">...</Button>}
/>`,
    svelte: `<script>
  import { Button, Item } from "@nnavales/ui/svelte";
</script>

<Item
  icon="A"
  title="Deploy finished"
  description="Build 482 passed all checks."
>
  {#snippet actions()}
    <Button variant="ghost" icon aria-label="More actions">...</Button>
  {/snippet}
</Item>`,
  },
  examples: {
    vanilla: [
      [`Linked item`, `<a class="item item-link" href="/projects/alpha">
  <span class="item-media item-media-image"><img src="/covers/alpha.png" alt=""></span>
  <p class="item-title">Alpha</p>
  <p class="item-description">Deployment dashboard</p>
</a>`],
      [`Item with media icon`, `<div class="item">
  <span class="item-media item-media-icon" aria-hidden="true">?</span>
  <p class="item-title">Help center</p>
  <p class="item-description">Guides and answers</p>
</div>`],
    ],
    react: [
      [`Linked item`, `import { Item } from "@nnavales/ui/react";

<Item
  href="/projects/alpha"
  imageSrc="/covers/alpha.png"
  title="Alpha"
  description="Deployment dashboard"
/>`],
      [`Item with media icon`, `import { Item } from "@nnavales/ui/react";

<Item icon="?" title="Help center" description="Guides and answers" />`],
    ],
    svelte: [
      [`Linked item`, `<script>
  import { Item } from "@nnavales/ui/svelte";
</script>

<Item
  href="/projects/alpha"
  imageSrc="/covers/alpha.png"
  title="Alpha"
  description="Deployment dashboard"
/>`],
      [`Item with media icon`, `<script>
  import { Item } from "@nnavales/ui/svelte";
</script>

<Item icon="?" title="Help center" description="Guides and answers" />`],
    ],
  },
};
