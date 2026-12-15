<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface EmptyProps extends Omit<HTMLAttributes, "class"> {
    /** Icon node rendered in the media slot above the title. */
    media?: Snippet | string;
    title: Snippet | string;
    description?: Snippet | string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    media,
    title,
    description,
    class: className,
    children,
    ...rest
  }: EmptyProps = $props();
</script>

<div class={cx("empty", className)} {...rest}>
  {#if media}
    <span class="empty-media"><span>{#if typeof media === "string"}{media}{:else}{@render media()}{/if}</span></span>
  {/if}
  <h3 class="empty-title">{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</h3>
  {#if description}
    <p class="empty-description">{#if typeof description === "string"}{description}{:else}{@render description()}{/if}</p>
  {/if}
  {#if children}
    <div class="empty-content">{@render children()}</div>
  {/if}
</div>
