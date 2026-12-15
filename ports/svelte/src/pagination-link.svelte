<script lang="ts" module>
  import type { HTMLAnchorAttributes } from "svelte/elements";

  export interface PaginationLinkProps extends Omit<HTMLAnchorAttributes, "class" | "aria-current" | "aria-disabled"> {
    current?: boolean;
    disabled?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { current = false, disabled = false, class: className, children, ...rest }: PaginationLinkProps = $props();
</script>

<a
  class={cx("pagination-link", className)}
  aria-current={current ? "page" : undefined}
  aria-disabled={disabled || undefined}
  {...rest}
>
  {@render children?.()}
</a>
