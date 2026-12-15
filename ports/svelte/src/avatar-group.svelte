<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface AvatarGroupProps extends Omit<HTMLAttributes, "class"> {
    size?: "sm" | "md" | "lg";
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { size = "md", children, class: className, ...rest }: AvatarGroupProps = $props();
</script>

<span class={cx("avatar-group", size !== "md" && `avatar-${size}`, className)} {...rest}>{@render children?.()}</span>
