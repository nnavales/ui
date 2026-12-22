export default {
  slug: "stack",
  when: [
    `Use Stack to arrange related content vertically with consistent spacing.`,
    `Use it for forms, card bodies, and page sections that read top to bottom.`,
  ],
  avoid: [
    `Do not use Stack for horizontal groups. Use Cluster instead.`,
    `Do not use Stack for responsive columns. Use Grid instead.`,
  ],
  minimal: {
    vanilla: `<div class="stack">
  <p>First item</p>
  <p>Second item</p>
</div>`,
    react: `import { Stack } from "@nnavales/ui/react";

<Stack>
  <p>First item</p>
  <p>Second item</p>
</Stack>`,
    svelte: `<script>
  import { Stack } from "@nnavales/ui/svelte";
</script>

<Stack>
  <p>First item</p>
  <p>Second item</p>
</Stack>`,
  },
  examples: {
    vanilla: [
      [`Custom gap`, `<div class="stack" style="--stack-gap: var(--spacing-4)">
  <h2>Account</h2>
  <p>Manage your profile and preferences.</p>
</div>`],
      [`Nested sections`, `<div class="stack">
  <section class="stack">
    <h2>Profile</h2>
    <p>Update your name and email.</p>
  </section>
  <section class="stack">
    <h2>Notifications</h2>
    <p>Choose which updates you receive.</p>
  </section>
</div>`],
    ],
    react: [
      [`Custom gap`, `import { Stack } from "@nnavales/ui/react";

<Stack gap={4}>
  <h2>Account</h2>
  <p>Manage your profile and preferences.</p>
</Stack>`],
      [`Nested sections`, `import { Stack } from "@nnavales/ui/react";

<Stack gap={6}>
  <section>
    <h2>Profile</h2>
    <p>Update your name and email.</p>
  </section>
  <section>
    <h2>Notifications</h2>
    <p>Choose which updates you receive.</p>
  </section>
</Stack>`],
    ],
    svelte: [
      [`Custom gap`, `<script>
  import { Stack } from "@nnavales/ui/svelte";
</script>

<Stack gap={4}>
  <h2>Account</h2>
  <p>Manage your profile and preferences.</p>
</Stack>`],
      [`Nested sections`, `<script>
  import { Stack } from "@nnavales/ui/svelte";
</script>

<Stack gap={6}>
  <section>
    <h2>Profile</h2>
    <p>Update your name and email.</p>
  </section>
  <section>
    <h2>Notifications</h2>
    <p>Choose which updates you receive.</p>
  </section>
</Stack>`],
    ],
  },
};
