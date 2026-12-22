export default {
  slug: "kbd",
  when: [
    `Use Kbd to show a keyboard key or shortcut in help text and menus.`,
    `Use it for one key or a short sequence of keys.`,
  ],
  avoid: [
    `Do not use Kbd as a clickable button. It is a visual hint only.`,
    `Do not use Kbd for long labels or full sentences.`,
  ],
  minimal: {
    vanilla: `<kbd class="kbd">Enter</kbd>`,
    react: `import { Kbd } from "@nnavales/ui/react";

<Kbd>Enter</Kbd>`,
    svelte: `<script>
  import { Kbd } from "@nnavales/ui/svelte";
</script>

<Kbd>Enter</Kbd>`,
  },
  examples: {
    vanilla: [
      [`Shortcut`, `<p>Save changes <kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">S</kbd></p>`],
      [`Escape hint`, `<p>Press <kbd class="kbd">Esc</kbd> to close the dialog.</p>`],
    ],
    react: [
      [`Shortcut`, `import { Kbd } from "@nnavales/ui/react";

<p>Save changes <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd></p>`],
      [`Escape hint`, `import { Kbd } from "@nnavales/ui/react";

<p>Press <Kbd>Esc</Kbd> to close the dialog.</p>`],
    ],
    svelte: [
      [`Shortcut`, `<script>
  import { Kbd } from "@nnavales/ui/svelte";
</script>

<p>Save changes <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd></p>`],
      [`Escape hint`, `<script>
  import { Kbd } from "@nnavales/ui/svelte";
</script>

<p>Press <Kbd>Esc</Kbd> to close the dialog.</p>`],
    ],
  },
};
