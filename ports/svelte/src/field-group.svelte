<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface FieldGroupProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: FieldGroupProps = $props();
</script>

<div class={cx("field-group", className)} {...rest}>{@render children?.()}</div>
