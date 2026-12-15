<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    ProgressChangeDetail,
    ProgressController,
  } from "../../../system/dist/esm/components/progress/progress.js";

  export type { ProgressChangeDetail, ProgressController };

  export interface ProgressProps extends Omit<HTMLAttributes, "class"> {
    /** Controlled value. When set, changes are synced through the engine controller. */
    value?: number;
    defaultValue?: number;
    max?: number;
    label?: Snippet | string;
    showValue?: boolean;
    onValueChange?: (detail: ProgressChangeDetail) => void;
    controller?: ElementController<ProgressController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Progress as ProgressEngine } from "../../../system/dist/esm/components/progress/progress.js";
  import { untrack } from "svelte";
  import { createUiAction, cx } from "./internal.js";

  let {
    value,
    defaultValue = 0,
    max = 100,
    label,
    showValue = true,
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: ProgressProps = $props();

  const initialValue = untrack(() => value ?? defaultValue);

  const mount = createUiAction(ProgressEngine);

  $effect(() => {
    if (value === undefined || !controller) return;
    if (controller.getValue() !== value) controller.setValue(value);
  });
</script>

<div
  class={cx("progress-wrapper", className)}
  use:mount={{
    events: { progresschange: onValueChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: max,
  }}
  {...rest}
>
  {#if label !== undefined || showValue}
    <div class="progress-header">
      {#if label !== undefined}
        <span class="progress-label">{#if typeof label === "string"}{label}{:else}{@render label()}{/if}</span>
      {/if}
      {#if showValue}
        <span class="progress-value">{`${Math.round((initialValue / max) * 100)}%`}</span>
      {/if}
    </div>
  {/if}
  <progress class="progress" value={initialValue} {max}></progress>
</div>
