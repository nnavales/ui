<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export type AvatarSize = "sm" | "md" | "lg";

  export interface AvatarProps extends Omit<HTMLAttributes, "class"> {
    size?: AvatarSize;
    /** When set, renders a bare `<img>` instead of children. */
    src?: string;
    alt?: string;
    /** Presence dot. Its color is set through `statusColor`. */
    status?: boolean;
    statusColor?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    size = "md",
    src,
    alt = "",
    status = false,
    statusColor,
    class: className,
    children,
    ...rest
  }: AvatarProps = $props();
</script>

<span
  class={cx("avatar", size !== "md" && `avatar-${size}`, className)}
  {...rest}
>
  {#if src}
    <img {src} {alt} />
  {:else}
    {@render children?.()}
  {/if}
  {#if status}
    <span class="avatar-status" style={statusColor ? `color:${statusColor}` : undefined} aria-hidden="true"></span>
  {/if}
</span>
