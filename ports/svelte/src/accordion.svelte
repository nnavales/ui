<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    AccordionChangeDetail,
    AccordionController,
  } from "../../../system/dist/esm/components/accordion/accordion.js";

  export type { AccordionChangeDetail, AccordionController };

  export type AccordionItem = {
    value?: string;
    trigger: Snippet | string;
    content: Snippet;
    open?: boolean;
    disabled?: boolean;
  };

  export interface AccordionProps extends Omit<HTMLAttributes, "class"> {
    items: readonly AccordionItem[];
    multiple?: boolean;
    /** Controlled open values. Synced through the engine controller when changed. */
    openValue?: readonly string[] | string | null;
    defaultOpenValue?: readonly string[] | string | null;
    onChange?: (detail: AccordionChangeDetail) => void;
    controller?: ElementController<AccordionController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Accordion as AccordionEngine } from "../../../system/dist/esm/components/accordion/accordion.js";
  import { untrack } from "svelte";
  import { createUiAction, cx } from "./internal.js";

  let {
    items,
    multiple = false,
    openValue,
    defaultOpenValue,
    onChange,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: AccordionProps = $props();

  const toValueArray = (input: readonly string[] | string | null | undefined): string[] =>
    input === undefined || input === null ? [] : typeof input === "string" ? [input] : [...input];
  const sameValues = (a: readonly string[], b: readonly string[]): boolean =>
    a.length === b.length && a.every((entry) => b.includes(entry));

  const initialOpen = untrack(() => toValueArray(openValue ?? defaultOpenValue));
  const structureKey = $derived(
    `${items.map((item) => `${item.value ?? ""}:${item.disabled ? 1 : 0}`).join(",")}:${multiple ? 1 : 0}`,
  );

  const mount = createUiAction(AccordionEngine);

  $effect(() => {
    if (openValue === undefined || !controller) return;
    const next = toValueArray(openValue);
    if (!sameValues(controller.getValue(), next)) {
      controller.setValue(multiple ? next : (next[0] ?? null));
    }
  });
</script>

<div
  class={cx("accordion", className)}
  data-multiple={multiple || undefined}
  use:mount={{
    events: { accordionchange: onChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: structureKey,
  }}
  {...rest}
>
  {#each items as item, index (item.value ?? index)}
    <div class="accordion-item" data-value={item.value}>
      <button
        type="button"
        class="accordion-trigger"
        aria-expanded={item.open ?? (item.value !== undefined && initialOpen.includes(item.value))}
        disabled={item.disabled}
      >
        {#if typeof item.trigger === "string"}{item.trigger}{:else}{@render item.trigger()}{/if}
      </button>
      <div class="accordion-content">{@render item.content()}</div>
    </div>
  {/each}
</div>
