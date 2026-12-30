<script lang="ts" module>
  import type { HTMLAnchorAttributes } from "svelte/elements";

  export interface HeaderLinkProps extends Omit<HTMLAnchorAttributes, "class" | "aria-current"> {
    current?: boolean;
    external?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    current = false,
    external = false,
    class: className,
    children,
    ...rest
  }: HeaderLinkProps = $props();
</script>

<a
  class={cx("header-link", external && "header-link-external", className)}
  aria-current={current ? "page" : undefined}
  {...rest}
>
  {@render children?.()}
  {#if external}
    <svg class="header-link-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  {/if}
</a>
