<script lang="ts" module>
  import type { HTMLInputAttributes } from "svelte/elements";

  export interface CheckboxProps extends Omit<HTMLInputAttributes, "class" | "type"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, ...rest }: CheckboxProps = $props();
</script>

<input type="checkbox" class={cx("checkbox", className)} {...rest} />
