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
    header?: Snippet | string;
    footer?: Snippet;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    image,
    cover = false,
    header,
    footer,
    class: className,
    children,
    ...rest
  }: CardProps = $props();
</script>

<div class={cx("card", cover && "card-cover", className)} {...rest}>
  {#if image}
    <div class="card-image">{@render image()}</div>
  {/if}
  {#if header}
    <div class="card-header">
      {#if typeof header === "string"}{header}{:else}{@render header()}{/if}
    </div>
  {/if}
  {#if children}
    <div class="card-content">{@render children()}</div>
  {/if}
  {#if footer}
    <div class="card-footer">{@render footer()}</div>
  {/if}
</div>
