<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { TocController } from "../../../system/dist/esm/components/toc/toc.js";

  export type { TocController };

  export interface TocItem {
    id: string;
    label: string;
  }

  export interface TocProps extends Omit<HTMLAttributes<HTMLElement>, "class"> {
    items: readonly TocItem[];
    title?: string;
    controller?: ElementController<TocController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Toc as TocEngine } from "../../../system/dist/esm/components/toc/toc.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    items,
    title = "On this page",
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: TocProps = $props();

  const mount = createUiAction(TocEngine);
</script>

<nav
  class={cx("toc", className)}
  aria-label={title}
  use:mount={{ onController: (ctrl) => (controller = ctrl) }}
  {...rest}
>
  <p class="toc-title">{title}</p>
  <ul class="toc-list">
    {#each items as item (item.id)}
      <li>
        <a class="toc-link" href={`#${item.id}`}>{item.label}</a>
      </li>
    {/each}
  </ul>
</nav>
