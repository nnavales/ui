<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    ToggleGroupChangeDetail,
    ToggleGroupController,
  } from "../../../system/dist/esm/components/toggle-group/toggle-group.js";

  export type { ToggleGroupChangeDetail, ToggleGroupController };

  export type ToggleGroupItem = {
    value: string;
    label: Snippet | string;
    disabled?: boolean;
    /** Initial pressed state when neither `value` nor `defaultValue` selects it. */
    pressed?: boolean;
  };

  export type ToggleGroupSize = "sm" | "md" | "lg";

  export interface ToggleGroupProps extends Omit<HTMLAttributes, "class"> {
    items: readonly ToggleGroupItem[];
    /** Controlled value. Synced through the engine when changed. */
    value?: string | null;
    defaultValue?: string | null;
    orientation?: "horizontal" | "vertical";
    size?: ToggleGroupSize;
    onValueChange?: (detail: ToggleGroupChangeDetail) => void;
    controller?: ElementController<ToggleGroupController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { ToggleGroup as ToggleGroupEngine } from "../../../system/dist/esm/components/toggle-group/toggle-group.js";
  import { untrack } from "svelte";
  import { createUiAction, cx } from "./internal.js";

  let {
    items,
    value,
    defaultValue,
    orientation = "horizontal",
    size = "md",
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: ToggleGroupProps = $props();

  const initialValue = untrack(() => value ?? defaultValue ?? null);
  const structureKey = $derived(
    items.map((item) => `${item.value}:${item.disabled ? 1 : 0}`).join(","),
  );

  const mount = createUiAction(ToggleGroupEngine);

  $effect(() => {
    if (value === undefined || !controller) return;
    if (controller.getValue() !== value) controller.setValue(value);
  });
</script>

<div
  role="group"
  class={cx(
    "toggle-group",
    orientation === "vertical" && "toggle-group-vertical",
    size !== "md" && `toggle-group-${size}`,
    className,
  )}
  use:mount={{
    events: { togglegroupchange: onValueChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: structureKey,
  }}
  {...rest}
>
  {#each items as item (item.value)}
    <button
      type="button"
      class="toggle-group-item"
      data-value={item.value}
      aria-pressed={item.pressed ?? item.value === initialValue}
      disabled={item.disabled}
    >
      {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
    </button>
  {/each}
</div>
