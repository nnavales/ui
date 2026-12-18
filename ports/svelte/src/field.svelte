<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface FieldProps extends Omit<HTMLAttributes, "class"> {
    /** Title text. Rendered as a label when `htmlFor` is set, otherwise as a paragraph. */
    title?: Snippet | string;
    /** Associates the title label with a control id. */
    htmlFor?: string;
    /** Helper text shown below the title. */
    description?: Snippet | string;
    /** Error message shown below the control. */
    error?: Snippet | string;
    /** Places title/content and control on the same row. */
    horizontal?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    title,
    htmlFor,
    description,
    error,
    horizontal = false,
    class: className,
    children,
    ...rest
  }: FieldProps = $props();
</script>

<div class={cx("field", horizontal && "field-horizontal", className)} {...rest}>
  {#if title}
    <div class="field-content">
      {#if htmlFor}
        <label class="field-title" for={htmlFor}>{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</label>
      {:else}
        <p class="field-title">{#if typeof title === "string"}{title}{:else}{@render title()}{/if}</p>
      {/if}
      {#if description}
        <p class="field-description">{#if typeof description === "string"}{description}{:else}{@render description()}{/if}</p>
      {/if}
    </div>
  {/if}
  {@render children?.()}
  {#if error}
    <p class="field-error">{#if typeof error === "string"}{error}{:else}{@render error()}{/if}</p>
  {/if}
</div>
