<script lang="ts" module>
  import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    ComboboxChangeDetail,
    ComboboxController,
  } from "../../../system/dist/esm/components/combobox/combobox.js";

  export type { ComboboxChangeDetail, ComboboxController };

  export interface ComboboxProps extends Omit<HTMLAttributes, "class"> {
    multiple?: boolean;
    clearable?: boolean;
    disabled?: boolean;
    placeholder?: string;
    inputProps?: Omit<HTMLInputAttributes, "class" | "value" | "onchange" | "placeholder" | "disabled">;
    /** Item markup, composed with `ComboboxItem` and `ComboboxGroup`. */
    onValueChange?: (detail: ComboboxChangeDetail) => void;
    controller?: ElementController<ComboboxController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Combobox as ComboboxEngine } from "../../../system/dist/esm/components/combobox/combobox.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    multiple = false,
    clearable = false,
    disabled = false,
    placeholder,
    inputProps,
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: ComboboxProps = $props();

  const mount = createUiAction(ComboboxEngine);
</script>

<div
  class={cx("combobox", className)}
  data-multiple={multiple || undefined}
  data-clearable={clearable || undefined}
  aria-disabled={disabled || undefined}
  use:mount={{
    events: { comboboxchange: onValueChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: `${multiple ? 1 : 0}:${clearable ? 1 : 0}`,
  }}
  {...rest}
>
  {#if multiple}
    <div class="combobox-chips">
      <input
        class="combobox-chips-input"
        {placeholder}
        {disabled}
        {...inputProps}
      />
    </div>
  {:else}
    <input
      class="input combobox-input"
      {placeholder}
      {disabled}
      {...inputProps}
    />
  {/if}
  <div class="combobox-content">{@render children?.()}</div>
</div>
