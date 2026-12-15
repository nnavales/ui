import { forwardRef, useRef } from "react";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { DataTable as DataTableEngine } from "../../../system/dist/esm/components/data-table/data-table.js";
import type {
  DataTableController,
  DataTableLoadMoreDetail,
  DataTableRowActionDetail,
  DataTableSelectionChangeDetail,
  DataTableSortChangeDetail,
  DataTableSortComparator,
} from "../../../system/dist/esm/components/data-table/data-table.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { Glyph } from "./icon.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

/** Row action detail, named after the `datatableaction` event. */
export type DataTableActionDetail = DataTableRowActionDetail;

export type {
  DataTableController,
  DataTableLoadMoreDetail,
  DataTableSelectionChangeDetail,
  DataTableSortChangeDetail,
  DataTableSortComparator,
};

export type DataTableProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Full table markup: scroll region, table, head and body, as in the stories. */
  children?: ReactNode;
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
  className?: string;
};

/**
 * Data table enhancement over consumer-rendered table markup.
 * Selection, sorting state and infinite-scroll sentinel are owned by
 * the engine. The ref exposes the engine controller.
 */
export const DataTable = forwardRef<
  ElementController<DataTableController, HTMLElement>,
  DataTableProps
>(function DataTable(
  {
    children,
    sortComparators,
    onSortChange,
    onSelectionChange,
    onRowAction,
    onLoadMore,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<DataTableController, HTMLElement> | null>(null);

  useUiComponent(hostRef, DataTableEngine, {
    events: {
      datatablesortchange: onSortChange,
      datatableselectionchange: onSelectionChange,
      datatableaction: onRowAction,
      datatableloadmore: onLoadMore,
    },
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
  });

  useIsomorphicLayoutEffect(() => {
    if (sortComparators) {
      controllerRef.current?.setSortComparators(sortComparators);
    }
  }, [sortComparators]);

  return (
    <div ref={hostRef} className={cx("data-table", className)} {...rest}>
      {children}
    </div>
  );
});

export type DataTableScrollProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "className" | "tabIndex" | "role"
> & {
  tabIndex?: number;
  role?: string;
  className?: string;
  children?: ReactNode;
};

export type DataTableSortButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "type"
> & {
  /** Renders the sort glyph after the label. Defaults to true. */
  icon?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Sort button for a sortable header cell. Put it inside a `th` with data-sort-key. */
export const DataTableSortButton = forwardRef<HTMLButtonElement, DataTableSortButtonProps>(
  function DataTableSortButton({ icon = true, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("data-table-sort", className)}
        {...rest}
      >
        {children}
        {icon ? <Glyph name="sort" className="data-table-sort-icon" /> : null}
      </button>
    );
  },
);

/** Scrollable region that wraps the table. Pass an `aria-label`. */
export const DataTableScroll = forwardRef<HTMLDivElement, DataTableScrollProps>(
  function DataTableScroll(
    { tabIndex = 0, role = "region", className, children, ...rest },
    ref,
  ) {
    return (
      <div
        ref={ref}
        tabIndex={tabIndex}
        role={role}
        className={cx("data-table-scroll", className)}
        {...rest}
      >
        {children}
      </div>
    );
  },
);
