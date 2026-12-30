<script lang="ts" module>
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface HeaderLogoProps extends Omit<HTMLAnchorAttributes, "class"> {
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: HeaderLogoProps = $props();
</script>

<a class={cx("header-logo", className)} {...rest}>
  {#if children}{@render children()}{:else}<span class="header-logo-mark"></span>{/if}
</a>
