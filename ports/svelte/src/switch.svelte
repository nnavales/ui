<script lang="ts" module>
  import type { HTMLInputAttributes } from "svelte/elements";

  export interface SwitchProps extends Omit<HTMLInputAttributes, "class" | "type"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, ...rest }: SwitchProps = $props();
</script>

<input type="checkbox" class={cx("switch", className)} role="switch" {...rest} />
