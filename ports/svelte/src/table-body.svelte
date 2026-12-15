<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TableBodyProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  let { class: className, children, ...rest }: TableBodyProps = $props();
</script>

<tbody class={className} {...rest}>
  {@render children?.()}
</tbody>
