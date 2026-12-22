export default {
  slug: "container",
  when: [
    `Use Container to cap the inline width of page content and center it.`,
    `Use it for forms, settings panels, and article bodies that need a readable measure.`,
  ],
  avoid: [
    `Do not use Container for full-bleed backgrounds. Wrap the background and put Container inside it.`,
    `Do not use Container as a grid. Use Grid for columns.`,
  ],
  minimal: {
    vanilla: `<div class="container">
  <p>Page content</p>
</div>`,
    react: `import { Container } from "@nnavales/ui/react";

<Container>
  <p>Page content</p>
</Container>`,
    svelte: `<script>
  import { Container } from "@nnavales/ui/svelte";
</script>

<Container>
  <p>Page content</p>
</Container>`,
  },
  examples: {
    vanilla: [
      [`Narrow form`, `<div class="container" style="--container-max-width: calc(var(--u) * 120)">
  <form class="stack">
    <label class="label" for="email">Email</label>
    <input class="input" id="email" type="email">
  </form>
</div>`],
      [`Scrollable panel`, `<div class="container" style="--container-max-height: calc(var(--u) * 80); overflow: auto">
  <p>Long panel content</p>
</div>`],
    ],
    react: [
      [`Narrow form`, `import { Container, Stack } from "@nnavales/ui/react";

<Container maxWidth="calc(var(--u) * 120)">
  <form>
    <Stack>
      <label className="label" htmlFor="email">Email</label>
      <input className="input" id="email" type="email" />
    </Stack>
  </form>
</Container>`],
      [`Scrollable panel`, `import { Container } from "@nnavales/ui/react";

<Container maxHeight="calc(var(--u) * 80)" style={{ overflow: "auto" }}>
  <p>Long panel content</p>
</Container>`],
    ],
    svelte: [
      [`Narrow form`, `<script>
  import { Container, Stack } from "@nnavales/ui/svelte";
</script>

<Container maxWidth="calc(var(--u) * 120)">
  <form>
    <Stack>
      <label class="label" for="email">Email</label>
      <input class="input" id="email" type="email">
    </Stack>
  </form>
</Container>`],
      [`Scrollable panel`, `<script>
  import { Container } from "@nnavales/ui/svelte";
</script>

<Container maxHeight="calc(var(--u) * 80)" style="overflow: auto">
  <p>Long panel content</p>
</Container>`],
    ],
  },
};
