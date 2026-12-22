export default {
  slug: "cluster",
  when: [
    `Use Cluster to place related controls or tags in a horizontal row that wraps.`,
    `Use it for toolbars, button groups, and metadata rows.`,
  ],
  avoid: [
    `Do not use Cluster for vertical sections. Use Stack instead.`,
    `Do not force a single line when items should wrap. Cluster wraps by design.`,
  ],
  minimal: {
    vanilla: `<div class="cluster">
  <button class="btn">Save</button>
  <button class="btn btn-ghost">Cancel</button>
</div>`,
    react: `import { Cluster, Button } from "@nnavales/ui/react";

<Cluster>
  <Button>Save</Button>
  <Button variant="ghost">Cancel</Button>
</Cluster>`,
    svelte: `<script>
  import { Cluster, Button } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <Button>Save</Button>
  <Button variant="ghost">Cancel</Button>
</Cluster>`,
  },
  examples: {
    vanilla: [
      [`Toolbar with spacer`, `<div class="cluster">
  <strong>Filters</strong>
  <span class="spacer"></span>
  <button class="btn btn-sm">Reset</button>
  <button class="btn btn-sm btn-action">Apply</button>
</div>`],
      [`Wrapping tags`, `<div class="cluster" style="--cluster-gap: var(--spacing-2)">
  <span class="badge">Design</span>
  <span class="badge">Engineering</span>
  <span class="badge">Product</span>
</div>`],
    ],
    react: [
      [`Toolbar with spacer`, `import { Button, Cluster, Spacer } from "@nnavales/ui/react";

<Cluster>
  <strong>Filters</strong>
  <Spacer />
  <Button size="sm">Reset</Button>
  <Button size="sm" variant="action">Apply</Button>
</Cluster>`],
      [`Wrapping tags`, `import { Badge, Cluster } from "@nnavales/ui/react";

<Cluster gap={2}>
  <Badge>Design</Badge>
  <Badge>Engineering</Badge>
  <Badge>Product</Badge>
</Cluster>`],
    ],
    svelte: [
      [`Toolbar with spacer`, `<script>
  import { Button, Cluster, Spacer } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <strong>Filters</strong>
  <Spacer />
  <Button size="sm">Reset</Button>
  <Button size="sm" variant="action">Apply</Button>
</Cluster>`],
      [`Wrapping tags`, `<script>
  import { Badge, Cluster } from "@nnavales/ui/svelte";
</script>

<Cluster gap={2}>
  <Badge>Design</Badge>
  <Badge>Engineering</Badge>
  <Badge>Product</Badge>
</Cluster>`],
    ],
  },
};
