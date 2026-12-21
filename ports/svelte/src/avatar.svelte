<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export type AvatarSize = "sm" | "md" | "lg";

  export interface AvatarProps extends Omit<HTMLAttributes, "class"> {
    size?: AvatarSize;
    /** When set, renders a bare `<img>` instead of children. */
    imageSrc?: string;
    imageAlt?: string;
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
    imageSrc,
    imageAlt = "",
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
  {#if imageSrc}
    <img src={imageSrc} alt={imageAlt} />
  {:else}
    {@render children?.()}
  {/if}
  {#if status}
    <span class="avatar-status" style={statusColor ? `color:${statusColor}` : undefined} aria-hidden="true"></span>
  {/if}
</span>
