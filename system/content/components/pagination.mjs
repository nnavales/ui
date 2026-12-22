export default {
  slug: "pagination",
  when: [
    `Use Pagination to move through a long list of pages or results.`,
    `Use the compact form on small screens to keep previous and next visible.`,
  ],
  avoid: [
    `Do not use Pagination for fewer than two pages.`,
    `Do not use Pagination to load content inline. Use a Load more button instead.`,
  ],
  minimal: {
    vanilla: `<nav class="pagination" aria-label="Pagination">
  <ul class="pagination-content">
    <li class="pagination-item"><a class="pagination-link pagination-previous" href="/items?page=1">Previous</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=1" aria-current="page">1</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=2">2</a></li>
    <li class="pagination-item"><a class="pagination-link pagination-next" href="/items?page=2">Next</a></li>
  </ul>
</nav>`,
    react: `import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@nnavales/ui/react";

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2">2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>`,
    svelte: `<script>
  import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@nnavales/ui/svelte";
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2">2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>`,
  },
  examples: {
    vanilla: [
      [`With ellipsis`, `<nav class="pagination" aria-label="Pagination">
  <ul class="pagination-content">
    <li class="pagination-item"><a class="pagination-link pagination-previous" href="/items?page=1">Previous</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=1">1</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=2" aria-current="page">2</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=3">3</a></li>
    <li class="pagination-item"><span class="pagination-ellipsis" aria-hidden="true">...</span></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=12">12</a></li>
    <li class="pagination-item"><a class="pagination-link pagination-next" href="/items?page=3">Next</a></li>
  </ul>
</nav>`],
      [`Disabled previous link`, `<nav class="pagination" aria-label="Pagination">
  <ul class="pagination-content">
    <li class="pagination-item"><a class="pagination-link pagination-previous" href="/items?page=1" aria-disabled="true">Previous</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=1" aria-current="page">1</a></li>
    <li class="pagination-item"><a class="pagination-link pagination-next" href="/items?page=2">Next</a></li>
  </ul>
</nav>`],
    ],
    react: [
      [`With ellipsis`, `import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@nnavales/ui/react";

<Pagination aria-label="Results">
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1">1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2" current>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=12">12</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=3" /></PaginationItem>
  </PaginationContent>
</Pagination>`],
      [`Disabled previous link`, `import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@nnavales/ui/react";

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" disabled /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>`],
    ],
    svelte: [
      [`With ellipsis`, `<script>
  import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@nnavales/ui/svelte";
</script>

<Pagination aria-label="Results">
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1">1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2" current>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=12">12</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=3" /></PaginationItem>
  </PaginationContent>
</Pagination>`],
      [`Disabled previous link`, `<script>
  import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@nnavales/ui/svelte";
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" disabled /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>`],
    ],
  },
};
