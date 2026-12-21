<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import { Card as CardEngine } from "../../../system/dist/esm/components/card/card.js";

  export type { CardController, CardOptions } from "../../../system/dist/esm/components/card/card.js";

  /** Imperative helpers from the engine, for non-component construction. Prefer the `Card` component. */
  export const createCard = CardEngine.create;
  export const renderCard = CardEngine.render;
  export const mountCard = CardEngine.mount;

  export interface CardProps extends Omit<HTMLAttributes, "class"> {
    image?: Snippet;
    cover?: boolean;
    /** Free-form header content. Takes precedence over title/description/action. */
    header?: Snippet | string;
    title?: Snippet | string;
    description?: Snippet | string;
    /** Action shown at the top-right of the header (e.g. icon button/menu). */
    action?: Snippet;
    footer?: Snippet;
    /** Shows a separator line above the footer. */
    footerSeparated?: boolean;
    size?: "compact" | "spacious";
    /** Adds hover/press feedback for clickable cards. */
    interactive?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    image,
    cover = false,
    header,
    title,
    description,
    action,
    footer,
    footerSeparated = false,
    size,
    interactive = false,
    class: className,
    children,
    ...rest
  }: CardProps = $props();
</script>

<div
  class={cx("card", cover && "card-cover", size === "compact" && "card-compact", size === "spacious" && "card-spacious", interactive && "card-interactive", className)}
  {...rest}
>
  {#if image}
    <div class="card-image">{@render image()}</div>
  {/if}
  {#if header}
    <div class="card-header">
      {#if typeof header === "string"}{header}{:else}{@render header()}{/if}
    </div>
  {:else if title || description || action}
    <div class="card-header">
      <div class="card-header-row">
        <div class="card-header-text">
          {#if title}<div class="card-title">{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</div>{/if}
          {#if description}<div class="card-description">{#if typeof description === "string"}{description}{:else}{@render description()}{/if}</div>{/if}
        </div>
        {#if action}<div class="card-action">{@render action()}</div>{/if}
      </div>
    </div>
  {/if}
  {#if children}
    <div class="card-content">{@render children()}</div>
  {/if}
  {#if footer}
    <div class={cx("card-footer", footerSeparated && "card-footer-separated")}>{@render footer()}</div>
  {/if}
</div>
