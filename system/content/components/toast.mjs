export default {
  slug: "toast",
  when: [
    `Use Toast to confirm a completed action or report a short-lived problem.`,
    `Keep the title short and add a description only when it helps the user act.`,
  ],
  avoid: [
    `Do not use Toast for content the user must read later. Use Callout or a page message instead.`,
    `Do not show more than three toasts at once.`,
  ],
  minimal: {
    vanilla: `<button class="btn" id="save-profile" type="button">Save profile</button>
<script type="module">
  import { Toast } from "@nnavales/ui";
  document.getElementById("save-profile").addEventListener("click", () => {
    Toast.show({ type: "success", title: "Saved", description: "Your profile has been updated." });
  });
</script>`,
    react: `import { Button, Toast } from "@nnavales/ui/react";

<Button onClick={() => Toast.show({ type: "success", title: "Saved" })}>Save profile</Button>`,
    svelte: `<script>
  import { Button, Toast } from "@nnavales/ui/svelte";
</script>

<Button onclick={() => Toast.show({ type: "success", title: "Saved" })}>Save profile</Button>`,
  },
  examples: {
    vanilla: [
      [`Error toast with action`, `<script type="module">
  import { Toast } from "@nnavales/ui";
  Toast.show({
    type: "info",
    title: "Message archived",
    description: "It can still be restored.",
    actionProps: { children: "Undo", onClick: () => Toast.show({ title: "Restored" }) },
  });
</script>`],
      [`Dismiss a toast`, `<script type="module">
  import { Toast } from "@nnavales/ui";
  const id = Toast.show({ title: "Upload started", duration: null });
  Toast.update(id, { title: "Upload complete", type: "success", duration: 3000 });
</script>`],
    ],
    react: [
      [`Error toast`, `import { Button, Toast } from "@nnavales/ui/react";

<Button onClick={() => Toast.show({ type: "error", title: "Upload failed", description: "Check your connection and try again." })}>
  Upload
</Button>`],
      [`Toast with action`, `import { Toast } from "@nnavales/ui/react";

Toast.show({
  type: "info",
  title: "Message archived",
  description: "It can still be restored.",
  actionProps: { children: "Undo", onClick: () => Toast.show({ title: "Restored" }) },
});`],
    ],
    svelte: [
      [`Error toast`, `<script>
  import { Button, Toast } from "@nnavales/ui/svelte";
</script>

<Button onclick={() => Toast.show({ type: "error", title: "Upload failed", description: "Check your connection and try again." })}>
  Upload
</Button>`],
      [`Toast with action`, `<script>
  import { Toast } from "@nnavales/ui/svelte";

  Toast.show({
    type: "info",
    title: "Message archived",
    actionProps: { children: "Undo", onClick: () => Toast.show({ title: "Restored" }) },
  });
</script>`],
    ],
  },
};
