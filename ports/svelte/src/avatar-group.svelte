<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface AvatarGroupProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: AvatarGroupProps = $props();
</script>

<span class={cx("avatar-group", className)} {...rest}>{@render children?.()}</span>
