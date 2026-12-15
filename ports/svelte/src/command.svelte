<script lang="ts" module>
  import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    CommandActionDetail,
    CommandController,
  } from "../../../system/dist/esm/components/command/command.js";

  export type { CommandActionDetail, CommandController };

  export type CommandItemData = {
    value: string;
    label: Snippet | string;
    disabled?: boolean;
  };

  export type CommandGroupData = {
    label?: Snippet | string;
    items: readonly CommandItemData[];
  };

  export interface CommandProps extends Omit<HTMLAttributes, "class"> {
    /** Grouped entries rendered into the list. Ignored when `children` are provided. */
    groups?: readonly CommandGroupData[];
    /** Flat entries rendered into the list. Ignored when `children` are provided. */
    items?: readonly CommandItemData[];
    /** Custom list content, for example `CommandEntry` parts. Takes precedence over `groups` and `items`. */
    footer?: Snippet;
    emptyText?: string;
    placeholder?: string;
    inputProps?: Omit<HTMLInputAttributes, "class" | "value" | "onchange" | "placeholder" | "type">;
    onAction?: (detail: CommandActionDetail) => void;
    controller?: ElementController<CommandController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Command as CommandEngine } from "../../../system/dist/esm/components/command/command.js";
  import Glyph from "./glyph.svelte";
  import { createUiAction, cx } from "./internal.js";

  let {
    groups,
    items,
    footer,
    emptyText,
    placeholder,
    inputProps,
    onAction,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: CommandProps = $props();

  const mount = createUiAction(CommandEngine);
  const emptyLabel = $derived(emptyText ?? "No results found.");
</script>

{#snippet renderEntry(itemData: CommandItemData)}
  <div class="command-item" data-value={itemData.value} aria-disabled={itemData.disabled || undefined}>
    {#if typeof itemData.label === "string"}{itemData.label}{:else}{@render itemData.label()}{/if}
  </div>
{/snippet}

<div
  class={cx("command", className)}
  data-empty-text={emptyText}
  use:mount={{
    events: { commandaction: onAction },
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  <div class="command-search">
    <Glyph name="search" className="command-search-icon" />
    <input class="input command-input" type="search" {placeholder} {...inputProps} />
  </div>
  <div class="command-list">
    {#if children}
      {@render children()}
    {:else if groups}
      {#each groups as group, groupIndex (groupIndex)}
        <div class="command-group">
          {#if group.label}
            <div class="command-label">
              {#if typeof group.label === "string"}{group.label}{:else}{@render group.label()}{/if}
            </div>
          {/if}
          {#each group.items as entry (entry.value)}
            {@render renderEntry(entry)}
          {/each}
        </div>
      {/each}
    {:else if items}
      {#each items as entry (entry.value)}
        {@render renderEntry(entry)}
      {/each}
    {/if}
    <div class="command-empty" hidden>{emptyLabel}</div>
  </div>
  {#if footer}
    <div class="command-footer">{@render footer()}</div>
  {/if}
</div>
