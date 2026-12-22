export default {
  slug: "spinner",
  when: [
    `Use Spinner to show that work is in progress when the duration is unknown.`,
    `Add an aria-label when the spinner is the only status on screen.`,
  ],
  avoid: [
    `Do not use Spinner for a known progress value. Use Progress instead.`,
    `Do not show Spinner without context about what is loading.`,
  ],
  minimal: {
    vanilla: `<span class="spinner" role="status" aria-label="Loading"></span>`,
    react: `import { Spinner } from "@nnavales/ui/react";

<Spinner aria-label="Loading" />`,
    svelte: `<script>
  import { Spinner } from "@nnavales/ui/svelte";
</script>

<Spinner aria-label="Loading" />`,
  },
  examples: {
    vanilla: [
      [`Small inline spinner`, `<p class="cluster"><span class="spinner spinner-sm" role="status" aria-label="Saving"></span> Saving changes</p>`],
      [`Large spinner`, `<div class="center"><span class="spinner spinner-lg" role="status" aria-label="Loading results"></span></div>`],
    ],
    react: [
      [`Small inline spinner`, `import { Cluster, Spinner } from "@nnavales/ui/react";

<Cluster><Spinner size="sm" aria-label="Saving" /> Saving changes</Cluster>`],
      [`Large spinner`, `import { Center, Spinner } from "@nnavales/ui/react";

<Center><Spinner size="lg" aria-label="Loading results" /></Center>`],
    ],
    svelte: [
      [`Small inline spinner`, `<script>
  import { Cluster, Spinner } from "@nnavales/ui/svelte";
</script>

<Cluster><Spinner size="sm" aria-label="Saving" /> Saving changes</Cluster>`],
      [`Large spinner`, `<script>
  import { Center, Spinner } from "@nnavales/ui/svelte";
</script>

<Center><Spinner size="lg" aria-label="Loading results" /></Center>`],
    ],
  },
};
