export default {
  slug: "center",
  when: [
    `Use Center to place one block or message in the middle of its parent on both axes.`,
    `Use the screen option to center a standalone page such as a sign-in form or status message.`,
  ],
  avoid: [
    `Do not use Center for a horizontal row of controls. Use Cluster instead.`,
    `Do not wrap long page content in Center. Use Container for width limits.`,
  ],
  minimal: {
    vanilla: `<div class="center">
  <p>Centered content</p>
</div>`,
    react: `import { Center } from "@nnavales/ui/react";

<Center>
  <p>Centered content</p>
</Center>`,
    svelte: `<script>
  import { Center } from "@nnavales/ui/svelte";
</script>

<Center>
  <p>Centered content</p>
</Center>`,
  },
  examples: {
    vanilla: [
      [`Full viewport`, `<div class="center center-screen">
  <p>Signed in. Redirecting...</p>
</div>`],
      [`Error message`, `<div class="center">
  <div class="stack">
    <h2>Page not found</h2>
    <p>The page may have moved.</p>
  </div>
</div>`],
    ],
    react: [
      [`Full viewport`, `import { Center } from "@nnavales/ui/react";

<Center screen>
  <p>Signed in. Redirecting...</p>
</Center>`],
      [`Error message`, `import { Center, Stack } from "@nnavales/ui/react";

<Center>
  <Stack>
    <h2>Page not found</h2>
    <p>The page may have moved.</p>
  </Stack>
</Center>`],
    ],
    svelte: [
      [`Full viewport`, `<script>
  import { Center } from "@nnavales/ui/svelte";
</script>

<Center screen>
  <p>Signed in. Redirecting...</p>
</Center>`],
      [`Error message`, `<script>
  import { Center, Stack } from "@nnavales/ui/svelte";
</script>

<Center>
  <Stack>
    <h2>Page not found</h2>
    <p>The page may have moved.</p>
  </Stack>
</Center>`],
    ],
  },
};
