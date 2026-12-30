import { forwardRef } from "react";
import type {
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";
import { cx } from "./internal.js";

type ElementProps<Tag extends keyof HTMLElementTagNameMap> = Omit<
  ComponentPropsWithoutRef<Tag>,
  "className"
> & {
  className?: string;
  children?: ReactNode;
};

export type TableProps = ElementProps<"table">;

/** CSS-only table composed from the `Table*` parts in this file. */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  { className, children, ...rest },
  ref,
) {
  return (
    <table ref={ref} className={cx("table", className)} {...rest}>
      {children}
    </table>
  );
});

export const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  ElementProps<"caption">
>(function TableCaption({ className, children, ...rest }, ref) {
  return (
    <caption ref={ref} className={className} {...rest}>
      {children}
    </caption>
  );
});

export const TableHeader = forwardRef<HTMLTableSectionElement, ElementProps<"thead">>(
  function TableHeader({ className, children, ...rest }, ref) {
    return (
      <thead ref={ref} className={cx("table-header", className)} {...rest}>
        {children}
      </thead>
    );
  },
);

export const TableBody = forwardRef<HTMLTableSectionElement, ElementProps<"tbody">>(
  function TableBody({ className, children, ...rest }, ref) {
    return (
      <tbody ref={ref} className={className} {...rest}>
        {children}
      </tbody>
    );
  },
);

export const TableFooter = forwardRef<HTMLTableSectionElement, ElementProps<"tfoot">>(
  function TableFooter({ className, children, ...rest }, ref) {
    return (
      <tfoot ref={ref} className={cx("table-footer", className)} {...rest}>
        {children}
      </tfoot>
    );
  },
);

export const TableRow = forwardRef<HTMLTableRowElement, ElementProps<"tr">>(function TableRow(
  { className, children, ...rest },
  ref,
) {
  return (
    <tr ref={ref} className={cx("table-row", className)} {...rest}>
      {children}
    </tr>
  );
});

export type TableHeadProps = Omit<ComponentPropsWithoutRef<"th">, "className" | "scope"> & {
  scope?: "col" | "row" | "colgroup" | "rowgroup";
  className?: string;
  children?: ReactNode;
};

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { scope = "col", className, children, ...rest },
  ref,
) {
  return (
    <th ref={ref} scope={scope} className={cx("table-head", className)} {...rest}>
      {children}
    </th>
  );
});

export const TableCell = forwardRef<HTMLTableCellElement, ElementProps<"td">>(
  function TableCell({ className, children, ...rest }, ref) {
    return (
      <td ref={ref} className={cx("table-cell", className)} {...rest}>
        {children}
      </td>
    );
  },
);

export type TableScrollProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "tabIndex" | "role"
> & {
  tabIndex?: number;
  role?: string;
  className?: string;
  children?: ReactNode;
};

/** Horizontally scrollable, keyboard-focusable table region. Pass an `aria-label`. */
export const TableScroll = forwardRef<HTMLDivElement, TableScrollProps>(function TableScroll(
  { tabIndex = 0, role = "region", className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} tabIndex={tabIndex} role={role} className={cx("table-scroll", className)} {...rest}>
      {children}
    </div>
  );
});
