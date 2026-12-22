export default {
  slug: "table",
  when: [
    `Use Table to show structured rows and columns of data.`,
    `Wrap wide tables in TableScroll so they stay usable on small screens.`,
  ],
  avoid: [
    `Do not use Table for sorting, selection, or row actions without DataTable.`,
    `Do not use Table for page layout. Use Grid or Stack instead.`,
  ],
  minimal: {
    vanilla: `<div class="table-scroll" tabindex="0" role="region" aria-label="Team members">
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
</div>`,
    react: `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableScroll } from "@nnavales/ui/react";

<TableScroll aria-label="Team members">
  <Table>
    <TableHeader>
      <TableRow><TableHead scope="col">Name</TableHead><TableHead scope="col">Role</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      <TableRow><TableCell>Ada Lovelace</TableCell><TableCell>Engineer</TableCell></TableRow>
    </TableBody>
  </Table>
</TableScroll>`,
    svelte: `<script>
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
</TableScroll>`,
  },
  examples: {
    vanilla: [
      [`With footer and caption`, `<div class="table-scroll" tabindex="0" role="region" aria-label="Invoices">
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
</div>`],
      [`Row header`, `<table class="table">
  <thead class="table-header">
    <tr class="table-row"><th class="table-head" scope="col">Plan</th><th class="table-head" scope="col">Price</th></tr>
  </thead>
  <tbody>
    <tr class="table-row"><th class="table-head" scope="row">Basic</th><td class="table-cell">$0</td></tr>
    <tr class="table-row"><th class="table-head" scope="row">Pro</th><td class="table-cell">$20</td></tr>
  </tbody>
</table>`],
    ],
    react: [
      [`With footer and caption`, `import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableScroll } from "@nnavales/ui/react";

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
</TableScroll>`],
      [`Row header`, `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nnavales/ui/react";

<Table>
  <TableHeader>
    <TableRow><TableHead scope="col">Plan</TableHead><TableHead scope="col">Price</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableHead scope="row">Basic</TableHead><TableCell>$0</TableCell></TableRow>
    <TableRow><TableHead scope="row">Pro</TableHead><TableCell>$20</TableCell></TableRow>
  </TableBody>
</Table>`],
    ],
    svelte: [
      [`With footer and caption`, `<script>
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
</TableScroll>`],
      [`Row header`, `<script>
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
</Table>`],
    ],
  },
};
