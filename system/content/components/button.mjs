export default {
  slug: "button",
  when: [
    `Use Button for an action that changes state or submits data.`,
    `Use the link variant or an anchor with the link class for navigation.`,
  ],
  avoid: [
    `Do not use a Button to navigate when a real link works. Use an anchor instead.`,
    `Do not use more than one action button in the same view unless the actions are equal in weight.`,
  ],
  minimal: {
    vanilla: `<button class="btn btn-action" type="button">Save changes</button>`,
    react: `import { Button } from "@nnavales/ui/react";

<Button variant="action">Save changes</Button>`,
    svelte: `<script>
  import { Button } from "@nnavales/ui/svelte";
</script>

<Button variant="action">Save changes</Button>`,
  },
  examples: {
    vanilla: [
      [`Icon button`, `<button class="btn btn-ghost btn-icon" type="button" aria-label="Search">
  <span aria-hidden="true">?</span>
</button>`],
      [`Destructive action`, `<button class="btn btn-destructive" type="button">Delete project</button>`],
    ],
    react: [
      [`Icon button`, `import { Button } from "@nnavales/ui/react";

<Button variant="ghost" icon aria-label="Search">?</Button>`],
      [`Destructive action`, `import { Button } from "@nnavales/ui/react";

<Button variant="destructive">Delete project</Button>`],
    ],
    svelte: [
      [`Icon button`, `<script>
  import { Button } from "@nnavales/ui/svelte";
</script>

<Button variant="ghost" icon aria-label="Search">?</Button>`],
      [`Destructive action`, `<script>
  import { Button } from "@nnavales/ui/svelte";
</script>

<Button variant="destructive">Delete project</Button>`],
    ],
  },
};
