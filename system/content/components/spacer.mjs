export default {
  slug: "spacer",
  when: [
    `Use Spacer to push siblings apart inside Cluster or another flex row.`,
    `Use it to keep one action at the end of a toolbar while the title stays at the start.`,
  ],
  avoid: [
    `Do not use Spacer as a page layout gap. Use Stack, Grid, or padding tokens.`,
    `Do not place Spacer outside a flex container. It has no effect there.`,
  ],
  minimal: {
    vanilla: `<div class="cluster">
  <span>Title</span>
  <span class="spacer"></span>
  <button class="btn">Action</button>
</div>`,
    react: `import { Cluster, Spacer, Button } from "@nnavales/ui/react";

<Cluster>
  <span>Title</span>
  <Spacer />
  <Button>Action</Button>
</Cluster>`,
    svelte: `<script>
  import { Cluster, Spacer, Button } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <span>Title</span>
  <Spacer />
  <Button>Action</Button>
</Cluster>`,
  },
  examples: {
    vanilla: [
      [`Header actions`, `<div class="cluster">
  <h2>Team members</h2>
  <span class="spacer"></span>
  <button class="btn btn-action">Invite</button>
</div>`],
      [`Row between values`, `<div class="cluster">
  <span>Total</span>
  <span class="spacer"></span>
  <strong>$240.00</strong>
</div>`],
    ],
    react: [
      [`Header actions`, `import { Button, Cluster, Spacer } from "@nnavales/ui/react";

<Cluster>
  <h2>Team members</h2>
  <Spacer />
  <Button variant="action">Invite</Button>
</Cluster>`],
      [`Row between values`, `import { Cluster, Spacer } from "@nnavales/ui/react";

<Cluster>
  <span>Total</span>
  <Spacer />
  <strong>$240.00</strong>
</Cluster>`],
    ],
    svelte: [
      [`Header actions`, `<script>
  import { Button, Cluster, Spacer } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <h2>Team members</h2>
  <Spacer />
  <Button variant="action">Invite</Button>
</Cluster>`],
      [`Row between values`, `<script>
  import { Cluster, Spacer } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <span>Total</span>
  <Spacer />
  <strong>$240.00</strong>
</Cluster>`],
    ],
  },
};
