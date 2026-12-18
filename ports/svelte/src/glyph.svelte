<script lang="ts" module>
  export interface GlyphProps {
    name: import("./icon.js").IconName;
    class?: string;
    className?: string;
  }
</script>

<script lang="ts">
  import { Icons } from "./icon.js";

  let { name, class: cls, className }: GlyphProps = $props();
  const klass = $derived(cls ?? className);
</script>

<span class={klass} data-icon={name} aria-hidden="true">
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- static registry glyph -->
  {@html Icons[name]}
</span>
