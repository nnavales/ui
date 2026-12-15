<script lang="ts" module>
  import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    SelectChangeDetail,
    SelectController,
  } from "../../../system/dist/esm/components/select/select.js";

  export type { SelectChangeDetail, SelectController };

  export type SelectItemData = {
    value: string;
    label: Snippet | string;
    selected?: boolean;
    disabled?: boolean;
    icon?: Snippet;
  };

  export type SelectGroupData = {
    label: Snippet | string;
    items: readonly SelectItemData[];
  };

  export interface SelectProps extends Omit<HTMLAttributes, "class"> {
    items?: readonly SelectItemData[];
    groups?: readonly SelectGroupData[];
    /** Custom list content. Rendered inside the listbox instead of `items`/`groups`, using the documented classes. */
    /** Controlled value. Synced through the engine controller when changed. */
    value?: string | null;
    defaultValue?: string | null;
    placeholder?: string;
    /** Accessible name for the trigger. */
    label?: string;
    searchable?: boolean;
    searchPlaceholder?: string;
    searchInputProps?: Omit<HTMLInputAttributes, "class" | "type">;
    disabled?: boolean;
    invalid?: boolean;
    onValueChange?: (detail: SelectChangeDetail) => void;
    controller?: ElementController<SelectController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Select as SelectEngine } from "../../../system/dist/esm/components/select/select.js";
  import Glyph from "./glyph.svelte";
  import { untrack } from "svelte";
  import { createUiAction, cx } from "./internal.js";

  let {
    items,
    groups,
    value,
    defaultValue,
    placeholder = "",
    label,
    searchable = false,
    searchPlaceholder,
    searchInputProps,
    disabled = false,
    invalid = false,
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: SelectProps = $props();

  const allItems = $derived(groups ? groups.flatMap((group) => group.items) : (items ?? []));
  const initialValue = untrack(
    () => value ?? defaultValue ?? allItems.find((item) => item.selected)?.value ?? null,
  );
  const selectedItem = $derived(allItems.find((item) => item.value === initialValue));

  const itemSignature = (item: SelectItemData): string =>
    `${item.value}:${item.selected ? 1 : 0}:${item.disabled ? 1 : 0}`;
  const structureKey = $derived(
    [
      groups
        ? groups.map((group) => group.items.map(itemSignature).join(",")).join("|")
        : allItems.map(itemSignature).join(","),
      searchable ? "search" : "",
      disabled ? "disabled" : "",
      invalid ? "invalid" : "",
      children ? "children" : "",
      placeholder,
    ].join(":"),
  );

  const mount = createUiAction(SelectEngine);

  $effect(() => {
    if (value === undefined || !controller) return;
    if (controller.getValue() !== value) controller.setValue(value);
  });
</script>

{#snippet renderItem(item: SelectItemData)}
  <div
    class="select-item"
    data-value={item.value}
    aria-selected={item.value === initialValue || undefined}
    aria-disabled={item.disabled || undefined}
  >
    {#if item.icon}{@render item.icon()}{/if}
    {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
  </div>
{/snippet}

{#key structureKey}
  <div
    class={cx("select", className)}
    aria-disabled={disabled || undefined}
    aria-invalid={invalid || undefined}
    use:mount={{
      events: { selectchange: onValueChange },
      onController: (c) => {
        controller = c;
      },
      remountKey: structureKey,
    }}
    {...rest}
  >
    <button type="button" class="select-trigger" aria-label={label}>
      <span class="select-value" data-placeholder={selectedItem ? undefined : ""}>
        {#if selectedItem}
          {#if typeof selectedItem.label === "string"}{selectedItem.label}{:else}{@render selectedItem.label()}{/if}
        {:else}
          {placeholder}
        {/if}
      </span>
    </button>
    <div class="select-content">
      {#if searchable}
        <div class="select-search">
          <Glyph name="search" className="select-search-icon" />
          <input class="input" type="search" placeholder={searchPlaceholder} {...searchInputProps} />
        </div>
      {/if}
      {#if children}
        {@render children()}
      {:else if groups}
        {#each groups as group, index (index)}
          <div class="select-group">
            <div class="select-group-label">
              {#if typeof group.label === "string"}{group.label}{:else}{@render group.label()}{/if}
            </div>
            {#each group.items as item (item.value)}
              {@render renderItem(item)}
            {/each}
          </div>
        {/each}
      {:else}
        <div class="select-group">
          {#each allItems as item (item.value)}
            {@render renderItem(item)}
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/key}
