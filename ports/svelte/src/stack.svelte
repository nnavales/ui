<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface StackProps extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Optional gap. Use any spacing token. */
    gap?: number;
    /** Additional CSS classes. */
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { gap, class: className, children, ...rest }: StackProps = $props();
</script>

<div
  class={cx("stack", className)}
  style:--stack-gap={gap !== undefined ? `var(--spacing-${gap})` : undefined}
  {...rest}
>
  {@render children?.()}
</div>
