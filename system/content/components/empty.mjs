export default {
  slug: "empty",
  when: [
    `Use Empty when a list, table, or panel has no items to show.`,
    `Use it to explain the empty state and offer the next action.`,
  ],
  avoid: [
    `Do not use Empty for loading states. Use Skeleton or Spinner instead.`,
    `Do not use Empty for error states unless the message tells the user what to do next.`,
  ],
  minimal: {
    vanilla: `<div class="empty">
  <h3 class="empty-title">No results</h3>
  <p class="empty-description">Try a different search term.</p>
</div>`,
    react: `import { Empty } from "@nnavales/ui/react";

<Empty title="No results" description="Try a different search term." />`,
    svelte: `<script>
  import { Empty } from "@nnavales/ui/svelte";
</script>

<Empty title="No results" description="Try a different search term." />`,
  },
  examples: {
    vanilla: [
      [`With action`, `<div class="empty">
  <h3 class="empty-title">No projects yet</h3>
  <p class="empty-description">Create a project to start tracking work.</p>
  <div class="empty-actions">
    <button class="btn btn-action" type="button">New project</button>
  </div>
</div>`],
      [`With icon`, `<div class="empty">
  <span class="empty-icon" aria-hidden="true">?</span>
  <h3 class="empty-title">No matches</h3>
  <p class="empty-description">Clear the filters and try again.</p>
</div>`],
    ],
    react: [
      [`With action`, `import { Button, Empty } from "@nnavales/ui/react";

<Empty title="No projects yet" description="Create a project to start tracking work.">
  <Button variant="action">New project</Button>
</Empty>`],
      [`With icon`, `import { Empty } from "@nnavales/ui/react";

<Empty title="No matches" description="Clear the filters and try again." icon="?">
  <Empty> </Empty>
</Empty>`],
    ],
    svelte: [
      [`With action`, `<script>
  import { Button, Empty } from "@nnavales/ui/svelte";
</script>

<Empty title="No projects yet" description="Create a project to start tracking work.">
  <Button variant="action">New project</Button>
</Empty>`],
      [`With icon`, `<script>
  import { Empty } from "@nnavales/ui/svelte";
</script>

<Empty>
  {#snippet icon()}<span aria-hidden="true">?</span>{/snippet}
  {#snippet title()}No matches{/snippet}
  {#snippet description()}Clear the filters and try again.{/snippet}
</Empty>`],
    ],
  },
};
