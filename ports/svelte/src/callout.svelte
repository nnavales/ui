<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  export type CalloutTone = "info" | "success" | "warning" | "danger";

  export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "title"> {
    tone?: CalloutTone;
    title?: Snippet | string;
    icon?: Snippet;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    tone = "info",
    title,
    icon,
    class: className,
    children,
    ...rest
  }: CalloutProps = $props();
</script>

<div role="note" class={cx("callout", tone !== "info" && `callout-${tone}`, className)} {...rest}>
  {#if icon}
    <span class="callout-icon" aria-hidden="true">{@render icon()}</span>
  {/if}
  <div class="callout-body">
    {#if title}
      <p class="callout-title">
        {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
      </p>
    {/if}
    {@render children?.()}
  </div>
</div>
