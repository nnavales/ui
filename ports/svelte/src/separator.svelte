<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SeparatorProps extends Omit<HTMLAttributes, "class"> {
    orientation?: "horizontal" | "vertical";
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    orientation = "horizontal",
    class: className,
    children,
    ...rest
  }: SeparatorProps = $props();

  const classes = $derived(
    cx("separator", orientation === "vertical" && "separator-vertical", className),
  );
  const orientationAttr = $derived(
    orientation === "vertical" ? ("vertical" as const) : undefined,
  );
</script>

{#if children}
  <div
    class={classes}
    role="separator"
    aria-orientation={orientationAttr}
    {...rest}
  >
    {@render children()}
  </div>
{:else}
  <hr class={classes} aria-orientation={orientationAttr} {...rest} />
{/if}
