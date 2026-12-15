<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export type AttachmentState = "done" | "uploading" | "error";

  export interface AttachmentProps extends Omit<HTMLAttributes, "class"> {
    state?: AttachmentState;
    /** Icon node rendered inside the media slot. */
    media: Snippet | string;
    title: Snippet | string;
    description?: Snippet | string;
    /** Action controls rendered above the hover overlay. */
    actions?: Snippet | string;
    /**
     * When set, renders the full-card overlay link or button.
     * Provide `triggerHref` for a link, otherwise a button is rendered.
     */
    triggerLabel?: string;
    triggerHref?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    state = "done",
    media,
    title,
    description,
    actions,
    triggerLabel,
    triggerHref,
    class: className,
    children,
    ...rest
  }: AttachmentProps = $props();
</script>

<div class={cx("attachment", `attachment-${state}`, className)} {...rest}>
  <span class="attachment-media">
    <span>{#if typeof media === "string"}{media}{:else}{@render media()}{/if}</span>
  </span>
  <div class="attachment-content">
    <span class="attachment-title">{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</span>
    {#if description}
      <span class="attachment-description">{#if typeof description === "string"}{description}{:else}{@render description()}{/if}</span>
    {/if}
  </div>
  {@render children?.()}
  {#if actions}
    <div class="attachment-actions">{#if typeof actions === "string"}{actions}{:else}{@render actions()}{/if}</div>
  {/if}
  {#if triggerLabel}
    {#if triggerHref}
      <a class="attachment-trigger" href={triggerHref} aria-label={triggerLabel}></a>
    {:else}
      <button type="button" class="attachment-trigger" aria-label={triggerLabel}></button>
    {/if}
  {/if}
</div>
