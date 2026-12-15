<script lang="ts" module>
  import type { HTMLSelectAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { ComponentController } from "../../../system/dist/esm/internal/component.js";

  export type NativeSelectSize = "sm" | "md" | "lg";

  export type NativeSelectOption = {
    value: string;
    label: Snippet | string;
    disabled?: boolean;
  };

  export interface NativeSelectProps extends Omit<HTMLSelectAttributes, "class"> {
    size?: NativeSelectSize;
    /** Convenience options. When omitted, render option elements as children. */
    options?: readonly NativeSelectOption[];
    controller?: ElementController<ComponentController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { NativeSelect as NativeSelectEngine } from "../../../system/dist/esm/components/native-select/native-select.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    size = "md",
    options,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: NativeSelectProps = $props();

  const mount = createUiAction(NativeSelectEngine);
</script>

<div class="native-select-wrapper">
  <select
    class={cx("native-select", size !== "md" && `native-select-${size}`, className)}
    use:mount={{
      onController: (c) => {
        controller = c;
      },
    }}
    {...rest}
  >
    {#if options}
      {#each options as option (option.value)}
        <option value={option.value} disabled={option.disabled}>
          {#if typeof option.label === "string"}{option.label}{:else}{@render option.label()}{/if}
        </option>
      {/each}
    {:else}
      {@render children?.()}
    {/if}
  </select>
</div>
