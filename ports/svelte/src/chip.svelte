<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export type ChipTone = "default" | "accent" | "success" | "danger";

  export interface ChipProps extends Omit<HTMLAttributes, "class"> {
    tone?: ChipTone;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    tone = "default",
    class: className,
    children,
    ...rest
  }: ChipProps = $props();
</script>

<span class={cx("chip", tone !== "default" && `chip-${tone}`, className)} {...rest}>
  {@render children?.()}
</span>
