export default {
  slug: "grid",
  when: [
    `Use Grid to lay out cards, tiles, and repeated items in responsive columns.`,
    `Use it when columns should wrap based on the available width, not fixed breakpoints.`,
  ],
  avoid: [
    `Do not use Grid for a single vertical or horizontal stack of items.`,
    `Do not set fixed widths on each child. Set the grid variables instead.`,
  ],
  minimal: {
    vanilla: `<div class="grid">
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</div>`,
    react: `import { Grid } from "@nnavales/ui/react";

<Grid>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>`,
    svelte: `<script>
  import { Grid } from "@nnavales/ui/svelte";
</script>

<Grid>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>`,
  },
  examples: {
    vanilla: [
      [`Three columns`, `<div class="grid" style="--grid-min-column-width: calc(var(--u) * 60); --grid-max-columns: 3; --grid-gap: var(--spacing-4)">
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</div>`],
      [`Compact gap`, `<div class="grid" style="--grid-gap: var(--spacing-2)">
  <button class="btn">One</button>
  <button class="btn">Two</button>
  <button class="btn">Three</button>
</div>`],
    ],
    react: [
      [`Three columns`, `import { Grid } from "@nnavales/ui/react";

<Grid gap={4} minColumnWidth="calc(var(--u) * 60)" maxColumns={3}>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>`],
      [`Compact gap`, `import { Grid } from "@nnavales/ui/react";

<Grid gap={2}>
  <button className="btn">One</button>
  <button className="btn">Two</button>
  <button className="btn">Three</button>
</Grid>`],
    ],
    svelte: [
      [`Three columns`, `<script>
  import { Grid } from "@nnavales/ui/svelte";
</script>

<Grid gap={4} minColumnWidth="calc(var(--u) * 60)" maxColumns={3}>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>`],
      [`Compact gap`, `<script>
  import { Grid } from "@nnavales/ui/svelte";
</script>

<Grid gap={2}>
  <button class="btn">One</button>
  <button class="btn">Two</button>
  <button class="btn">Three</button>
</Grid>`],
    ],
  },
};
