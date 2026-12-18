<script lang="ts" module>
  import type { HTMLInputAttributes } from "svelte/elements";

  export interface InputProps extends Omit<HTMLInputAttributes, "class"> {
    /** Visual size. */
    size?: "sm" | "md" | "lg";
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { size = "md", class: className, ...rest }: InputProps = $props();
</script>

<input class={cx("input", size !== "md" && `input-${size}`, className)} {...rest} />
