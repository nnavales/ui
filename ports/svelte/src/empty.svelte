<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface EmptyProps extends Omit<HTMLAttributes, "class"> {
    /** Icon shown above the title. */
    icon?: Snippet | string;
    title: Snippet | string;
    description?: Snippet | string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    icon,
    title,
    description,
    class: className,
    children,
    ...rest
  }: EmptyProps = $props();
</script>

<div class={cx("empty", className)} {...rest}>
  {#if icon}
    <span class="empty-icon"><span>{#if typeof icon === "string"}{icon}{:else}{@render icon()}{/if}</span></span>
  {/if}
  <h3 class="empty-title">{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</h3>
  {#if description}
    <p class="empty-description">{#if typeof description === "string"}{description}{:else}{@render description()}{/if}</p>
  {/if}
  {#if children}
    <div class="empty-actions">{@render children()}</div>
  {/if}
</div>
