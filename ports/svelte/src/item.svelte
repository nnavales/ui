<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface ItemProps extends Omit<HTMLAttributes, "class"> {
    /** Icon node rendered in the media slot. Ignored when `imageSrc` is set. */
    media?: Snippet | string;
    imageSrc?: string;
    imageAlt?: string;
    title: Snippet | string;
    description?: Snippet | string;
    /** Rendered in the actions slot. Omitting it on a link enables the CSS chevron. */
    actions?: Snippet | string;
    /** When set, the whole item is a link. */
    href?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    media,
    imageSrc,
    imageAlt = "",
    title,
    description,
    actions,
    href,
    class: className,
    ...rest
  }: ItemProps = $props();

  const classes = $derived(cx("item", href && "item-link", className));
</script>

{#snippet content()}
  {#if imageSrc}
    <span class="item-media item-media-image">
      <img src={imageSrc} alt={imageAlt} />
    </span>
  {:else if media}
    <span class="item-media">
      <span class="item-media-icon">{#if typeof media === "string"}{media}{:else}{@render media()}{/if}</span>
    </span>
  {/if}
  <p class="item-title">{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</p>
  {#if description}
    <p class="item-description">{#if typeof description === "string"}{description}{:else}{@render description()}{/if}</p>
  {/if}
  {#if actions}
    <div class="item-actions">{#if typeof actions === "string"}{actions}{:else}{@render actions()}{/if}</div>
  {/if}
{/snippet}

{#if href}
  <a class={classes} {href} {...rest}>
    {@render content()}
  </a>
{:else}
  <div class={classes} {...rest}>
    {@render content()}
  </div>
{/if}
