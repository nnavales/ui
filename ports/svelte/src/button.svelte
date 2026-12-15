<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export type ButtonVariant = "default" | "ghost" | "destructive" | "action" | "link";
  export type ButtonSize = "sm" | "md" | "lg";

  export interface ButtonProps extends Omit<HTMLButtonAttributes, "class"> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Square padding for an icon-only button. Requires an accessible name such as aria-label. */
    icon?: boolean;
    /** Full width. */
    block?: boolean;
    /** Pushes the first and last children to opposite edges. */
    between?: boolean;
    /** Aligns children to the start edge. */
    start?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    variant,
    size = "md",
    icon = false,
    block = false,
    between = false,
    start = false,
    type = "button",
    class: className,
    children,
    ...rest
  }: ButtonProps = $props();
</script>

<button
  {type}
  class={cx(
    "btn",
    variant ? `btn-${variant}` : false,
    size !== "md" ? `btn-${size}` : false,
    icon && "btn-icon",
    block && "btn-block",
    between && "btn-between",
    start && "btn-start",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</button>
