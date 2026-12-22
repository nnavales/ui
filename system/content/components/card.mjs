export default {
  slug: "card",
  when: [
    `Use Card to group related content and actions in one surface.`,
    `Use the interactive form when the whole card opens a detail view.`,
  ],
  avoid: [
    `Do not nest cards inside cards. Use sections or separators instead.`,
    `Do not put a single short value in a Card. Use MetricCard instead.`,
  ],
  minimal: {
    vanilla: `<div class="card">
  <div class="card-header">
    <h3 class="card-title">Project status</h3>
    <p class="card-description">Last updated today.</p>
  </div>
  <div class="card-content"><p>All checks passed.</p></div>
  <div class="card-footer"><button class="btn" type="button">View details</button></div>
</div>`,
    react: `import { Card, Button } from "@nnavales/ui/react";

<Card
  title="Project status"
  description="Last updated today."
  footer={<Button>View details</Button>}
>
  <p>All checks passed.</p>
</Card>`,
    svelte: `<script>
  import { Card, Button } from "@nnavales/ui/svelte";
</script>

<Card title="Project status" description="Last updated today.">
  <p>All checks passed.</p>
  {#snippet footer()}
    <Button>View details</Button>
  {/snippet}
</Card>`,
  },
  examples: {
    vanilla: [
      [`Interactive card`, `<a class="card card-interactive card-cover" href="/projects/alpha">
  <img class="card-image" src="/covers/alpha.png" alt="Alpha preview">
  <div class="card-header">
    <h3 class="card-title">Alpha</h3>
    <p class="card-description">Deployment dashboard</p>
  </div>
  <div class="card-content"><p>2 environments, 4 services.</p></div>
</a>`],
      [`Compact card with action`, `<div class="card card-compact">
  <div class="card-header">
    <h3 class="card-title">Invoice 1042</h3>
    <div class="card-action"><button class="btn btn-ghost btn-icon" aria-label="More actions">...</button></div>
  </div>
  <div class="card-content"><p>Paid on 12 March 2026.</p></div>
</div>`],
    ],
    react: [
      [`Interactive card`, `import { Card } from "@nnavales/ui/react";

<a className="card card-interactive card-cover" href="/projects/alpha">
  <Card
    cover
    interactive
    image={<img src="/covers/alpha.png" alt="Alpha preview" />}
    title="Alpha"
    description="Deployment dashboard"
  >
    <p>2 environments, 4 services.</p>
  </Card>
</a>`],
      [`Compact card with action`, `import { Button, Card } from "@nnavales/ui/react";

<Card
  size="compact"
  title="Invoice 1042"
  action={<Button variant="ghost" icon aria-label="More actions">...</Button>}
  footerSeparated
>
  <p>Paid on 12 March 2026.</p>
</Card>`],
    ],
    svelte: [
      [`Interactive card`, `<script>
  import { Card } from "@nnavales/ui/svelte";
</script>

<a class="card card-interactive card-cover" href="/projects/alpha">
  <Card
    cover
    interactive
    title="Alpha"
    description="Deployment dashboard"
  >
    {#snippet image()}<img src="/covers/alpha.png" alt="Alpha preview">{/snippet}
    <p>2 environments, 4 services.</p>
  </Card>
</a>`],
      [`Compact card with action`, `<script>
  import { Button, Card } from "@nnavales/ui/svelte";
</script>

<Card size="compact" title="Invoice 1042" footerSeparated>
  {#snippet action()}
    <Button variant="ghost" icon aria-label="More actions">...</Button>
  {/snippet}
  <p>Paid on 12 March 2026.</p>
</Card>`],
    ],
  },
};
