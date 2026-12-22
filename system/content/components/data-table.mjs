export default {
  slug: "data-table",
  when: [
    `Use DataTable to add sorting, selection, row actions, and load-more to table markup you own.`,
    `Use Table alone when you only need static table styling.`,
  ],
  avoid: [
    `Do not use DataTable for a small list of two or three rows. Use Table or Item instead.`,
    `Do not use DataTable to fetch or store data. Listen to its events and update your data source.`,
  ],
  minimal: {
    vanilla: `<div class="data-table">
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
</script>`,
    react: `import {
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
</DataTable>`,
    svelte: `<script>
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
</DataTable>`,
  },
  examples: {
    vanilla: [
      [`Selectable rows`, `<div class="data-table">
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
</script>`],
      [`Row actions`, `<div class="data-table">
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
</script>`],
    ],
    react: [
      [`Sortable columns`, `import {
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
</DataTable>`],
      [`Row actions`, `import { Button, DataTable, DataTableScroll, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nnavales/ui/react";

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
</DataTable>`],
    ],
    svelte: [
      [`Sortable columns`, `<script>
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
</DataTable>`],
      [`Row actions`, `<script>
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
</DataTable>`],
    ],
  },
};
