<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    TabsChangeDetail,
    TabsController,
  } from "../../../system/dist/esm/components/tabs/tabs.js";

  export type { TabsChangeDetail, TabsController };

  export type TabsItem = {
    value: string;
    label: Snippet | string;
    content?: Snippet;
    count?: Snippet | string | number;
    disabled?: boolean;
  };

  export interface TabsProps extends Omit<HTMLAttributes, "class"> {
    items: readonly TabsItem[];
    /** Controlled active value. Synced through the engine when changed. */
    value?: string;
    defaultValue?: string;
    /** Accessible name for the tab list. */
    listLabel?: string;
    onValueChange?: (detail: TabsChangeDetail) => void;
    controller?: ElementController<TabsController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Tabs as TabsEngine } from "../../../system/dist/esm/components/tabs/tabs.js";
  import { untrack } from "svelte";
  import { createUiAction, cx } from "./internal.js";

  let {
    items,
    value,
    defaultValue,
    listLabel,
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: TabsProps = $props();

  const initialValue = untrack(() => value ?? defaultValue ?? items.find((item) => !item.disabled)?.value);
  const structureKey = $derived(
    items.map((item) => `${item.value}:${item.disabled ? 1 : 0}`).join(","),
  );

  const mount = createUiAction(TabsEngine);

  $effect(() => {
    if (value === undefined || !controller) return;
    if (controller.getValue() !== value) controller.setValue(value);
  });
</script>

<div
  class={cx("tabs", className)}
  use:mount={{
    events: { tabschange: onValueChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: structureKey,
  }}
  {...rest}
>
  <div class="tabs-list" role="tablist" aria-label={listLabel}>
    {#each items as item (item.value)}
      <button
        type="button"
        class="tabs-trigger"
        data-value={item.value}
        role="tab"
        aria-selected={item.value === initialValue || undefined}
        disabled={item.disabled}
      >
        {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
        {#if item.count !== undefined}
          <span class="tabs-count">{#if typeof item.count === "string" || typeof item.count === "number"}{item.count}{:else}{@render item.count()}{/if}</span>
        {/if}
      </button>
    {/each}
  </div>
  {#each items as item (item.value)}
    <div class="tabs-content" data-value={item.value}>
      {@render item.content?.()}
    </div>
  {/each}
</div>
