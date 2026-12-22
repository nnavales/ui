export default {
  slug: "table-actions",
  title: `Table actions`,
  summary: `Build a DataTable with sortable columns, row selection, and per-row actions.`,
  description: `This recipe shows an invoices table. Users can sort by amount, select rows, and run an action from each row. The page keeps the data in application state and reacts to DataTable events.`,
  components: [
    `DataTable`,
    `Table`,
    `Button`,
    `Checkbox`,
  ],
  code: {
    vanilla: `<div class="data-table" id="invoices-table">
  <div class="data-table-scroll" tabindex="0" role="region" aria-label="Invoices">
    <table class="table">
      <thead class="table-header">
        <tr class="table-row">
          <th class="table-head" data-check><input class="checkbox" type="checkbox" aria-label="Select all"></th>
          <th class="table-head" scope="col">Invoice</th>
          <th class="table-head" scope="col" data-sort-key="amount" data-numeric>
            <button class="data-table-sort" type="button">Amount <span class="data-table-sort-icon" aria-hidden="true"></span></button>
          </th>
          <th class="table-head" scope="col" data-options>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr class="table-row" data-id="1043" data-amount="80">
          <td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select invoice 1043"></td>
          <td class="table-cell"><span class="data-table-primary">1043</span></td>
          <td class="table-cell" data-numeric>$80.00</td>
          <td class="table-cell" data-options>
            <button class="btn btn-sm btn-ghost" type="button" data-action="view">View</button>
          </td>
        </tr>
        <tr class="table-row" data-id="1042" data-amount="120">
          <td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select invoice 1042"></td>
          <td class="table-cell"><span class="data-table-primary">1042</span></td>
          <td class="table-cell" data-numeric>$120.00</td>
          <td class="table-cell" data-options>
            <button class="btn btn-sm btn-ghost" type="button" data-action="view">View</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
<script type="module">
  import { DataTable } from "@nnavales/ui";
  DataTable.init(document);

  const host = document.getElementById("invoices-table");
  host.addEventListener("datatableaction", (event) => {
    const { action, id } = event.detail;
    if (action === "view") location.hash = \`#/invoices/\${id}\`;
  });
</script>`,
    react: `import {
  Button,
  Checkbox,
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

const invoices = [
  { id: "1043", amount: 80 },
  { id: "1042", amount: 120 },
];

export function InvoicesTable() {
  return (
    <DataTable
      sortComparators={{ amount: (a, b) => Number(a.dataset.amount) - Number(b.dataset.amount) }}
      onRowAction={(detail) => {
        if (detail.action === "view") location.hash = \`#/invoices/\${detail.id}\`;
      }}
      onSelectionChange={(detail) => console.log(detail.selected)}
    >
      <DataTableScroll aria-label="Invoices">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead data-check><Checkbox aria-label="Select all" /></TableHead>
              <TableHead scope="col">Invoice</TableHead>
              <TableHead scope="col" data-sort-key="amount" data-numeric>
                <DataTableSortButton>Amount</DataTableSortButton>
              </TableHead>
              <TableHead scope="col" data-options>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id} data-id={invoice.id} data-amount={invoice.amount}>
                <TableCell data-check><Checkbox aria-label={\`Select invoice \${invoice.id}\`} /></TableCell>
                <TableCell><span className="data-table-primary">{invoice.id}</span></TableCell>
                <TableCell data-numeric>\${invoice.amount.toFixed(2)}</TableCell>
                <TableCell data-options>
                  <Button size="sm" variant="ghost" data-action="view">View</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableScroll>
    </DataTable>
  );
}`,
    svelte: `<script lang="ts">
  import {
    Button,
    Checkbox,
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

  const invoices = [
    { id: "1043", amount: 80 },
    { id: "1042", amount: 120 },
  ];
</script>

<DataTable
  sortComparators={{ amount: (a, b) => Number(a.dataset.amount) - Number(b.dataset.amount) }}
  onRowAction={(detail) => {
    if (detail.action === "view") location.hash = \`#/invoices/\${detail.id}\`;
  }}
  onSelectionChange={(detail) => console.log(detail.selected)}
>
  <DataTableScroll aria-label="Invoices">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead data-check><Checkbox aria-label="Select all" /></TableHead>
          <TableHead scope="col">Invoice</TableHead>
          <TableHead scope="col" data-sort-key="amount" data-numeric>
            <DataTableSortButton>Amount</DataTableSortButton>
          </TableHead>
          <TableHead scope="col" data-options>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {#each invoices as invoice (invoice.id)}
          <TableRow data-id={invoice.id} data-amount={invoice.amount}>
            <TableCell data-check><Checkbox aria-label={\`Select invoice \${invoice.id}\`} /></TableCell>
            <TableCell><span class="data-table-primary">{invoice.id}</span></TableCell>
            <TableCell data-numeric>\${invoice.amount.toFixed(2)}</TableCell>
            <TableCell data-options>
              <Button size="sm" variant="ghost" data-action="view">View</Button>
            </TableCell>
          </TableRow>
        {/each}
      </TableBody>
    </Table>
  </DataTableScroll>
</DataTable>`,
  },
  notes: [
    `Mark the select column with \`data-check\` and the actions column with \`data-options\`.`,
    `Put sort keys and numeric flags on \`<th>\` elements.`,
    `Give each row a stable \`data-id\`, and each action a \`data-action\` value.`,
    `Provide \`sortComparators\` for columns whose values are not plain text.`,
    `Use \`DataTableScroll\` so the table scrolls inside its own region.`,
  ],
};
