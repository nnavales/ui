<script lang="ts" module>
  import type { HTMLLabelAttributes } from "svelte/elements";

  export interface LabelProps extends Omit<HTMLLabelAttributes, "class"> {
    /** Decorative asterisk. The control itself must carry required or aria-required. */
    required?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { required = false, children, class: className, ...rest }: LabelProps = $props();
</script>

<label class={cx("label", required && "label-required", className)} {...rest}>{@render children?.()}</label>
