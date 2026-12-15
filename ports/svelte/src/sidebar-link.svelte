<script lang="ts" module>
  import type { HTMLAnchorAttributes } from "svelte/elements";

  export interface SidebarLinkProps extends Omit<HTMLAnchorAttributes, "class" | "aria-current"> {
    current?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    current = false,
    class: className,
    children,
    ...rest
  }: SidebarLinkProps = $props();
</script>

<a
  class={cx("sidebar-link", className)}
  aria-current={current ? "page" : undefined}
  {...rest}
>
  {@render children?.()}
</a>
