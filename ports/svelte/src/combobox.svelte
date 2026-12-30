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
    disabled?: boolean;
    size?: "sm" | "lg";
    placeholder?: string;
    emptyText?: string;
    /** Controlled value. String for single, string[] for multiple. */
    value?: string | string[] | null;
    defaultValue?: string | string[] | null;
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
    disabled = false,
    size,
    placeholder,
    emptyText,
    value,
    defaultValue,
    inputProps,
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: ComboboxProps = $props();

  const mount = createUiAction(ComboboxEngine);
  const initialValue = $state({ v: undefined as string | string[] | null | undefined });
  initialValue.v = value ?? defaultValue;

  $effect(() => {
    if (value === undefined || !controller) return;
    controller.setValue(value as any);
  });

  $effect(() => {
    if (value !== undefined) return;
    if (initialValue.v == null || !controller) return;
    controller.setValue(initialValue.v as any);
  });
</script>

<div
  class={cx("combobox", size === "sm" ? "combobox-sm" : size === "lg" ? "combobox-lg" : undefined, className)}
  data-multiple={multiple || undefined}
  data-empty-text={emptyText}
  aria-disabled={disabled || undefined}
  use:mount={{
    events: { comboboxchange: onValueChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: `${multiple ? 1 : 0}:${size ?? "md"}`,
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
