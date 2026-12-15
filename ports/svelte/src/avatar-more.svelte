<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface AvatarMoreProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: AvatarMoreProps = $props();
</script>

<span class={cx("avatar-more", className)} {...rest}>{@render children?.()}</span>
