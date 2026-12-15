<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TableCaptionProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  let { class: className, children, ...rest }: TableCaptionProps = $props();
</script>

<caption class={className} {...rest}>
  {@render children?.()}
</caption>
