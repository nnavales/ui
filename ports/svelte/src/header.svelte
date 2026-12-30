<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface HeaderProps extends Omit<HTMLAttributes, "class"> {
    /** Left slot (brand/logo). */
    start?: Snippet;
    /** Right slot (actions). */
    end?: Snippet;
    /** Center slot (navigation). */
    children?: Snippet;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { start, end, class: className, children, ...rest }: HeaderProps = $props();
</script>

<header class={cx("header", className)} {...rest}>
  <div class="header-inner">
    {#if start}<div class="header-start">{@render start()}</div>{/if}
    {#if children}<div class="header-center">{@render children()}</div>{/if}
    {#if end}<div class="header-end">{@render end()}</div>{/if}
  </div>
</header>
