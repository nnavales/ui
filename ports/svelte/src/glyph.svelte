<script lang="ts" module>
  export interface GlyphProps {
    name: import("./icon.js").IconName;
    class?: string;
  }
</script>

<script lang="ts">
  import { Icons } from "./icon.js";

  let { name, class: className }: GlyphProps = $props();
</script>

<span class={className} data-icon={name} aria-hidden="true">
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- static registry glyph -->
  {@html Icons[name]}
</span>
