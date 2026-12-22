export default {
  slug: "separator",
  when: [
    `Use Separator to divide groups of content or actions.`,
    `Use the vertical orientation inside a row, and the labeled form to mark a step or alternative.`,
  ],
  avoid: [
    `Do not use Separator as decoration between every item. Prefer spacing from Stack.`,
    `Do not use a vertical Separator outside a horizontal layout.`,
  ],
  minimal: {
    vanilla: `<hr class="separator">`,
    react: `import { Separator } from "@nnavales/ui/react";

<Separator />`,
    svelte: `<script>
  import { Separator } from "@nnavales/ui/svelte";
</script>

<Separator />`,
  },
  examples: {
    vanilla: [
      [`Labeled divider`, `<div class="separator" role="separator">
  <span>or</span>
</div>`],
      [`Vertical in a row`, `<div class="cluster">
  <button class="btn btn-ghost">Edit</button>
  <hr class="separator separator-vertical" aria-orientation="vertical">
  <button class="btn btn-ghost">Delete</button>
</div>`],
    ],
    react: [
      [`Labeled divider`, `import { Separator } from "@nnavales/ui/react";

<Separator>or</Separator>`],
      [`Vertical in a row`, `import { Button, Cluster, Separator } from "@nnavales/ui/react";

<Cluster>
  <Button variant="ghost">Edit</Button>
  <Separator orientation="vertical" />
  <Button variant="ghost">Delete</Button>
</Cluster>`],
    ],
    svelte: [
      [`Labeled divider`, `<script>
  import { Separator } from "@nnavales/ui/svelte";
</script>

<Separator>or</Separator>`],
      [`Vertical in a row`, `<script>
  import { Button, Cluster, Separator } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <Button variant="ghost">Edit</Button>
  <Separator orientation="vertical" />
  <Button variant="ghost">Delete</Button>
</Cluster>`],
    ],
  },
};
