# Table

CSS-only table.

## When to use

- Use Table to show structured rows and columns of data.
- Wrap wide tables in TableScroll so they stay usable on small screens.

## When not to use

- Do not use Table for sorting, selection, or row actions without DataTable.
- Do not use Table for page layout. Use Grid or Stack instead.

## Minimal usage

### Vanilla

```html
<div class="table-scroll" tabindex="0" role="region" aria-label="Team members">
  <table class="table">
    <thead class="table-header">
      <tr class="table-row">
        <th class="table-head" scope="col">Name</th>
        <th class="table-head" scope="col">Role</th>
      </tr>
    </thead>
    <tbody>
      <tr class="table-row">
        <td class="table-cell">Ada Lovelace</td>
        <td class="table-cell">Engineer</td>
      </tr>
    </tbody>
  </table>
</div>
```

### React

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableScroll } from "@nnavales/ui/react";

<TableScroll aria-label="Team members">
  <Table>
    <TableHeader>
      <TableRow><TableHead scope="col">Name</TableHead><TableHead scope="col">Role</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      <TableRow><TableCell>Ada Lovelace</TableCell><TableCell>Engineer</TableCell></TableRow>
    </TableBody>
  </Table>
</TableScroll>
```

### Svelte

```svelte
<script>
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableScroll } from "@nnavales/ui/svelte";
</script>

<TableScroll aria-label="Team members">
  <Table>
    <TableHeader>
      <TableRow><TableHead scope="col">Name</TableHead><TableHead scope="col">Role</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      <TableRow><TableCell>Ada Lovelace</TableCell><TableCell>Engineer</TableCell></TableRow>
    </TableBody>
  </Table>
</TableScroll>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |

#### Children and subcomponents

#### TableHeader

Header section (`thead`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### TableBody

Body section (`tbody`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### TableFooter

Footer section (`tfoot`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### TableRow

Row (`tr`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### TableHead

Header cell (`th`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `scope` | Prop | `"col" \| "row" \| "colgroup" \| "rowgroup"` | `"col"` | Header cell scope. Values: col, row, colgroup, rowgroup. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### TableCell

Data cell (`td`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### TableCaption

Caption (`caption`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### TableScroll

Scrollable region wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tabIndex` | Prop | `number` | `0` | Focusable scroll region index. |
| `role` | Prop | `string` | `"region"` | Accessible role of the scroll region. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |

#### Children and subcomponents

#### TableHeader

Header section (`thead`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### TableBody

Body section (`tbody`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### TableFooter

Footer section (`tfoot`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### TableRow

Row (`tr`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### TableHead

Header cell (`th`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `scope` | Prop | `"col" \| "row" \| "colgroup" \| "rowgroup"` | `"col"` | Header cell scope. Values: col, row, colgroup, rowgroup. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### TableCell

Data cell (`td`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### TableCaption

Caption (`caption`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### TableScroll

Scrollable region wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tabIndex` | Prop | `number` | `0` | Focusable scroll region index. |
| `role` | Prop | `string` | `"region"` | Accessible role of the scroll region. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.table` | Base | CSS-only table composed from the `Table*` parts in this file. |
| `.table-cell` | Part | Cell part of Table. |
| `.table-footer` | Part | Footer part of Table. |
| `.table-head` | Part | Head part of Table. |
| `.table-header` | Part | Header part of Table. |
| `.table-row` | Part | Row part of Table. |

## Examples

### Vanilla

#### With footer and caption

```html
<div class="table-scroll" tabindex="0" role="region" aria-label="Invoices">
  <table class="table">
    <caption>Invoices for March</caption>
    <thead class="table-header">
      <tr class="table-row"><th class="table-head" scope="col">Invoice</th><th class="table-head" scope="col">Amount</th></tr>
    </thead>
    <tbody>
      <tr class="table-row"><td class="table-cell">1042</td><td class="table-cell">$120.00</td></tr>
      <tr class="table-row"><td class="table-cell">1043</td><td class="table-cell">$80.00</td></tr>
    </tbody>
    <tfoot class="table-footer">
      <tr class="table-row"><td class="table-cell">Total</td><td class="table-cell">$200.00</td></tr>
    </tfoot>
  </table>
</div>
```

#### Row header

```html
<table class="table">
  <thead class="table-header">
    <tr class="table-row"><th class="table-head" scope="col">Plan</th><th class="table-head" scope="col">Price</th></tr>
  </thead>
  <tbody>
    <tr class="table-row"><th class="table-head" scope="row">Basic</th><td class="table-cell">$0</td></tr>
    <tr class="table-row"><th class="table-head" scope="row">Pro</th><td class="table-cell">$20</td></tr>
  </tbody>
</table>
```

### React

#### With footer and caption

```tsx
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableScroll } from "@nnavales/ui/react";

<TableScroll aria-label="Invoices">
  <Table>
    <TableCaption>Invoices for March</TableCaption>
    <TableHeader>
      <TableRow><TableHead scope="col">Invoice</TableHead><TableHead scope="col">Amount</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      <TableRow><TableCell>1042</TableCell><TableCell>$120.00</TableCell></TableRow>
      <TableRow><TableCell>1043</TableCell><TableCell>$80.00</TableCell></TableRow>
    </TableBody>
    <TableFooter>
      <TableRow><TableCell>Total</TableCell><TableCell>$200.00</TableCell></TableRow>
    </TableFooter>
  </Table>
</TableScroll>
```

#### Row header

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nnavales/ui/react";

<Table>
  <TableHeader>
    <TableRow><TableHead scope="col">Plan</TableHead><TableHead scope="col">Price</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableHead scope="row">Basic</TableHead><TableCell>$0</TableCell></TableRow>
    <TableRow><TableHead scope="row">Pro</TableHead><TableCell>$20</TableCell></TableRow>
  </TableBody>
</Table>
```

### Svelte

#### With footer and caption

```svelte
<script>
  import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableScroll } from "@nnavales/ui/svelte";
</script>

<TableScroll aria-label="Invoices">
  <Table>
    <TableCaption>Invoices for March</TableCaption>
    <TableHeader>
      <TableRow><TableHead scope="col">Invoice</TableHead><TableHead scope="col">Amount</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      <TableRow><TableCell>1042</TableCell><TableCell>$120.00</TableCell></TableRow>
      <TableRow><TableCell>1043</TableCell><TableCell>$80.00</TableCell></TableRow>
    </TableBody>
    <TableFooter>
      <TableRow><TableCell>Total</TableCell><TableCell>$200.00</TableCell></TableRow>
    </TableFooter>
  </Table>
</TableScroll>
```

#### Row header

```svelte
<script>
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nnavales/ui/svelte";
</script>

<Table>
  <TableHeader>
    <TableRow><TableHead scope="col">Plan</TableHead><TableHead scope="col">Price</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableHead scope="row">Basic</TableHead><TableCell>$0</TableCell></TableRow>
    <TableRow><TableHead scope="row">Pro</TableHead><TableCell>$20</TableCell></TableRow>
  </TableBody>
</Table>
```
