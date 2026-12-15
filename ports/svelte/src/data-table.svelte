<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    DataTableController,
    DataTableLoadMoreDetail,
    DataTableRowActionDetail,
    DataTableSelectionChangeDetail,
    DataTableSortChangeDetail,
    DataTableSortComparator,
  } from "../../../system/dist/esm/components/data-table/data-table.js";

  /** Row action detail, named after the `datatableaction` event. */
  export type DataTableActionDetail = DataTableRowActionDetail;

  export type {
    DataTableController,
    DataTableLoadMoreDetail,
    DataTableSelectionChangeDetail,
    DataTableSortChangeDetail,
    DataTableSortComparator,
  };

  export interface DataTableProps extends Omit<HTMLAttributes, "class"> {
    /** Full table markup: scroll region, table, head and body, as in the stories. */
    /**
     * Per-column row comparators, registered with the engine after mount.
     * When given, the engine reorders existing row nodes on sort. Without
     * them, sorting only updates `aria-sort` and emits for you to re-render.
     */
    sortComparators?: Partial<Record<string, DataTableSortComparator>>;
    onSortChange?: (detail: DataTableSortChangeDetail) => void;
    onSelectionChange?: (detail: DataTableSelectionChangeDetail) => void;
    onRowAction?: (detail: DataTableActionDetail) => void;
    onLoadMore?: (detail: DataTableLoadMoreDetail) => void;
    controller?: ElementController<DataTableController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { DataTable as DataTableEngine } from "../../../system/dist/esm/components/data-table/data-table.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    sortComparators,
    onSortChange,
    onSelectionChange,
    onRowAction,
    onLoadMore,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: DataTableProps = $props();

  const mount = createUiAction(DataTableEngine);

  $effect(() => {
    if (sortComparators && controller) {
      controller.setSortComparators(sortComparators);
    }
  });
</script>

<div
  class={cx("data-table", className)}
  use:mount={{
    events: {
      datatablesortchange: onSortChange,
      datatableselectionchange: onSelectionChange,
      datatableaction: onRowAction,
      datatableloadmore: onLoadMore,
    },
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  {@render children?.()}
</div>
