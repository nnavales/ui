<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export type BreadcrumbEntry =
    | {
        type: "page";
        label: string | Snippet;
        href?: string;
        current?: boolean;
        icon?: Snippet;
      }
    | { type: "ellipsis" };

  export interface BreadcrumbProps extends Omit<HTMLAttributes, "class"> {
    items: readonly BreadcrumbEntry[];
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    items,
    class: className,
    "aria-label": ariaLabel = "Breadcrumb",
    ...rest
  }: BreadcrumbProps = $props();
</script>

<nav class={cx("breadcrumb", className)} aria-label={ariaLabel} {...rest}>
  <ol class="breadcrumb-list">
    {#each items as item, index}
      {#if index > 0}
        <li class="breadcrumb-separator" aria-hidden="true">/</li>
      {/if}
      {#if item.type === "ellipsis"}
        <li class="breadcrumb-item">
          <span class="breadcrumb-ellipsis" aria-hidden="true">…</span>
        </li>
      {:else if item.current}
        <li class="breadcrumb-item">
          <span class="breadcrumb-current" aria-current="page">
            {#if item.icon}{@render item.icon()}{/if}
            <span>
              {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
            </span>
          </span>
        </li>
      {:else}
        <li class="breadcrumb-item">
          <a class="breadcrumb-link" href={item.href}>
            {#if item.icon}{@render item.icon()}{/if}
            <span>
              {#if typeof item.label === "string"}{item.label}{:else}{@render item.label()}{/if}
            </span>
          </a>
        </li>
      {/if}
    {/each}
  </ol>
</nav>
