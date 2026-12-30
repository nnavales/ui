# DataTable

Data table enhancement over consumer-rendered table markup. Selection, sorting state and infinite-scroll sentinel are owned by the engine.

## When to use

- Use DataTable to add sorting, selection, row actions, and load-more to table markup you own.
- Use Table alone when you only need static table styling.

## When not to use

- Do not use DataTable for a small list of two or three rows. Use Table or Item instead.
- Do not use DataTable to fetch or store data. Listen to its events and update your data source.

## Minimal usage

### Vanilla

```html
<div class="data-table">
  <div class="data-table-scroll" tabindex="0" role="region" aria-label="Projects">
    <table class="table">
      <thead class="table-header">
        <tr class="table-row">
          <th class="table-head" scope="col">Name</th>
          <th class="table-head" scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr class="table-row" data-id="alpha">
          <td class="table-cell">Alpha</td>
          <td class="table-cell">Active</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
<script type="module">
  import { DataTable } from "@nnavales/ui";
  DataTable.init(document);
</script>
```

### React

```tsx
import {
  DataTable,
  DataTableScroll,
  DataTableSortButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@nnavales/ui/react";

<DataTable>
  <DataTableScroll aria-label="Projects">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead data-sort-key="name"><DataTableSortButton>Name</DataTableSortButton></TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-id="alpha">
          <TableCell>Alpha</TableCell>
          <TableCell>Active</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </DataTableScroll>
</DataTable>
```

### Svelte

```svelte
<script>
  import {
    DataTable,
    DataTableScroll,
    DataTableSortButton,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@nnavales/ui/svelte";
</script>

<DataTable>
  <DataTableScroll aria-label="Projects">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead data-sort-key="name"><DataTableSortButton>Name</DataTableSortButton></TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-id="alpha">
          <TableCell>Alpha</TableCell>
          <TableCell>Active</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </DataTableScroll>
</DataTable>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

#### Events

| Event | Description |
| --- | --- |
| `datatableaction` | Custom event dispatched from the component element. |
| `datatableloadmore` | Custom event dispatched from the component element. |
| `datatableselectionchange` | Custom event dispatched from the component element. |
| `datatablesortchange` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `ReactNode` | - | Full table markup: scroll region, table, head and body. |

#### Children and subcomponents

#### DataTableScroll

Scrollable region wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tabIndex` | Prop | `number` | `0` | Focusable scroll region index. |
| `role` | Prop | `string` | `"region"` | Accessible role of the scroll region. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DataTableSortButton

Sort trigger for a column header marked with `data-sort-key`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` | Prop | `boolean` | `true` | Renders the sort glyph after the label. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `sortComparators` | Prop | `Partial<Record<string, DataTableSortComparator>>` | - | Per-column row comparators, registered with the engine after mount. When given, the engine reorders existing row nodes on sort. Without them, sorting only updates `aria-sort` and emits for you to re-render. |
| `onLoadMore` | Event | `(detail: DataTableLoadMoreDetail) => void` | - | Event handler. |
| `onRowAction` | Event | `(detail: DataTableActionDetail) => void` | - | Event handler. |
| `onSelectionChange` | Event | `(detail: DataTableSelectionChangeDetail) => void` | - | Event handler. |
| `onSortChange` | Event | `(detail: DataTableSortChangeDetail) => void` | - | Event handler. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `Snippet` | - | Full table markup: scroll region, table, head and body. |

#### Children and subcomponents

#### DataTableScroll

Scrollable region wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tabIndex` | Prop | `number` | `0` | Focusable scroll region index. |
| `role` | Prop | `string` | `"region"` | Accessible role of the scroll region. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DataTableSortButton

Sort trigger for a column header marked with `data-sort-key`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` | Prop | `boolean` | `true` | Renders the sort glyph after the label. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `sortComparators` | Prop | `Partial<Record<string, DataTableSortComparator>>` | - | Per-column row comparators, registered with the engine after mount. When given, the engine reorders existing row nodes on sort. Without them, sorting only updates `aria-sort` and emits for you to re-render. |
| `onLoadMore` | Event | `(detail: DataTableLoadMoreDetail) => void` | - | Event handler. |
| `onRowAction` | Event | `(detail: DataTableActionDetail) => void` | - | Event handler. |
| `onSelectionChange` | Event | `(detail: DataTableSelectionChangeDetail) => void` | - | Event handler. |
| `onSortChange` | Event | `(detail: DataTableSortChangeDetail) => void` | - | Event handler. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.data-table` | Base | Data table enhancement over consumer-rendered table markup. |
| `.data-table-primary` | Variant | Primary variant. |
| `.data-table-actions` | Part | Actions part of DataTable. |
| `.data-table-empty` | Part | Empty part of DataTable. |
| `.data-table-scroll` | Part | Scroll part of DataTable. |
| `.data-table-sort` | Part | Sort part of DataTable. |
| `.data-table-sort-icon` | Part | Icon element. |
| `.data-table-truncate` | Part | Truncate part of DataTable. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-sort` | `ascending`, `descending` | - |
| `data-action` | `any string` | - |
| `data-check` | - | - |
| `data-id` | `any string` | - |
| `data-numeric` | - | - |
| `data-options` | - | - |
| `data-sort-key` | `any string` | - |

### CSS variables

| Variable | Value |
| --- | --- |
| `--height` | `none` |
| `--width` | `calc(var(--u) * 180)` |

## Examples

### Vanilla

#### Selectable rows

```html
<div class="data-table">
  <div class="data-table-scroll" tabindex="0" role="region" aria-label="Invoices">
    <table class="table">
      <thead class="table-header">
        <tr class="table-row">
          <th class="table-head" data-check><input class="checkbox" type="checkbox" aria-label="Select all"></th>
          <th class="table-head" scope="col">Invoice</th>
          <th class="table-head" scope="col" data-numeric>Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr class="table-row" data-id="1042">
          <td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select invoice 1042"></td>
          <td class="table-cell">1042</td>
          <td class="table-cell" data-numeric>$120.00</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
<script type="module">
  import { DataTable } from "@nnavales/ui";
  DataTable.init(document);
</script>
```

#### Row actions

```html
<div class="data-table">
  <div class="data-table-scroll" tabindex="0" role="region" aria-label="Members">
    <table class="table">
      <thead class="table-header">
        <tr class="table-row">
          <th class="table-head" scope="col">Name</th>
          <th class="table-head" scope="col" data-options>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr class="table-row" data-id="ada">
          <td class="table-cell"><span class="data-table-primary">Ada Lovelace</span></td>
          <td class="table-cell" data-options>
            <button class="btn btn-sm btn-ghost" type="button" data-action="edit">Edit</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
<script type="module">
  import { DataTable } from "@nnavales/ui";
  DataTable.init(document);
</script>
```

### React

#### Sortable columns

```tsx
import {
  DataTable,
  DataTableScroll,
  DataTableSortButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@nnavales/ui/react";

<DataTable
  sortComparators={{ amount: (a, b) => Number(a.dataset.amount) - Number(b.dataset.amount) }}
  onSortChange={(detail) => console.log(detail)}
>
  <DataTableScroll aria-label="Invoices">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead data-sort-key="invoice">Invoice</TableHead>
          <TableHead data-sort-key="amount" data-numeric><DataTableSortButton>Amount</DataTableSortButton></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-id="1042" data-amount="120">
          <TableCell>1042</TableCell>
          <TableCell data-numeric>$120.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </DataTableScroll>
</DataTable>
```

#### Row actions

```tsx
import { Button, DataTable, DataTableScroll, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nnavales/ui/react";

<DataTable onRowAction={(detail) => console.log(detail.action, detail.id)}>
  <DataTableScroll aria-label="Members">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead data-options>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-id="ada">
          <TableCell><span className="data-table-primary">Ada Lovelace</span></TableCell>
          <TableCell data-options>
            <Button size="sm" variant="ghost" data-action="edit">Edit</Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </DataTableScroll>
</DataTable>
```

### Svelte

#### Sortable columns

```svelte
<script>
  import {
    DataTable,
    DataTableScroll,
    DataTableSortButton,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@nnavales/ui/svelte";
</script>

<DataTable onSortChange={(detail) => console.log(detail)}>
  <DataTableScroll aria-label="Invoices">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead data-sort-key="invoice">Invoice</TableHead>
          <TableHead data-sort-key="amount" data-numeric><DataTableSortButton>Amount</DataTableSortButton></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-id="1042" data-amount="120">
          <TableCell>1042</TableCell>
          <TableCell data-numeric>$120.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </DataTableScroll>
</DataTable>
```

#### Row actions

```svelte
<script>
  import { Button, DataTable, DataTableScroll, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nnavales/ui/svelte";
</script>

<DataTable onRowAction={(detail) => console.log(detail.action, detail.id)}>
  <DataTableScroll aria-label="Members">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead data-options>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-id="ada">
          <TableCell><span class="data-table-primary">Ada Lovelace</span></TableCell>
          <TableCell data-options>
            <Button size="sm" variant="ghost" data-action="edit">Edit</Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </DataTableScroll>
</DataTable>
```
