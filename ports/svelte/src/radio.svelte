<script lang="ts" module>
  import type { HTMLInputAttributes } from "svelte/elements";

  export interface RadioProps extends Omit<HTMLInputAttributes, "class" | "type"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, ...rest }: RadioProps = $props();
</script>

<input type="radio" class={cx("radio", className)} {...rest} />
