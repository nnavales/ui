export default {
  slug: "callout",
  when: [
    `Use Callout to show a note, warning, success message, or error that must stay next to the content.`,
    `Use the tone that matches the message and add a short title when the message needs a lead.`,
  ],
  avoid: [
    `Do not use Callout for transient feedback. Use Toast instead.`,
    `Do not use Callout for long documents or multi-section help.`,
  ],
  minimal: {
    vanilla: `<div class="callout" role="note">
  <div class="callout-body">
    <p class="callout-title">Heads up</p>
    <p>Your session expires in 10 minutes.</p>
  </div>
</div>`,
    react: `import { Callout } from "@nnavales/ui/react";

<Callout title="Heads up">
  <p>Your session expires in 10 minutes.</p>
</Callout>`,
    svelte: `<script>
  import { Callout } from "@nnavales/ui/svelte";
</script>

<Callout>
  {#snippet title()}Heads up{/snippet}
  <p>Your session expires in 10 minutes.</p>
</Callout>`,
  },
  examples: {
    vanilla: [
      [`Success message`, `<div class="callout callout-success" role="note">
  <div class="callout-body">
    <p class="callout-title">Changes saved</p>
    <p>The new settings apply immediately.</p>
  </div>
</div>`],
      [`Danger message`, `<div class="callout callout-danger" role="note">
  <div class="callout-body">
    <p class="callout-title">Delete failed</p>
    <p>The project still has active deployments.</p>
  </div>
</div>`],
    ],
    react: [
      [`Success message`, `import { Callout } from "@nnavales/ui/react";

<Callout tone="success" title="Changes saved">
  <p>The new settings apply immediately.</p>
</Callout>`],
      [`Danger message`, `import { Callout } from "@nnavales/ui/react";

<Callout tone="danger" title="Delete failed">
  <p>The project still has active deployments.</p>
</Callout>`],
    ],
    svelte: [
      [`Success message`, `<script>
  import { Callout } from "@nnavales/ui/svelte";
</script>

<Callout tone="success">
  {#snippet title()}Changes saved{/snippet}
  <p>The new settings apply immediately.</p>
</Callout>`],
      [`Danger message`, `<script>
  import { Callout } from "@nnavales/ui/svelte";
</script>

<Callout tone="danger">
  {#snippet title()}Delete failed{/snippet}
  <p>The project still has active deployments.</p>
</Callout>`],
    ],
  },
};
