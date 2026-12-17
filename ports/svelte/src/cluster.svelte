<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ClusterProps extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Optional gap. Use any spacing token. */
    gap?: number;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { gap, class: className, children, ...rest }: ClusterProps = $props();
</script>

<div
  class={cx("cluster", className)}
  style:--cluster-gap={gap !== undefined ? `var(--spacing-${gap})` : undefined}
  {...rest}
>
  {@render children?.()}
</div>
