export default {
  slug: "breadcrumb",
  when: [
    `Use Breadcrumb to show the path from the site root to the current page.`,
    `Use it on nested pages so users can move up one level.`,
  ],
  avoid: [
    `Do not use Breadcrumb as the primary navigation. Use NavigationMenu or Sidebar instead.`,
    `Do not include the current page as a link.`,
  ],
  minimal: {
    vanilla: `<nav class="breadcrumb" aria-label="Breadcrumb">
  <ol class="breadcrumb-list">
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/">Home</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page">Settings</span></li>
  </ol>
</nav>`,
    react: `import { Breadcrumb } from "@nnavales/ui/react";

<Breadcrumb
  items={[
    { type: "page", label: "Home", href: "/" },
    { type: "page", label: "Settings", current: true },
  ]}
/>`,
    svelte: `<script>
  import { Breadcrumb } from "@nnavales/ui/svelte";
</script>

<Breadcrumb items={[
  { type: "page", label: "Home", href: "/" },
  { type: "page", label: "Settings", current: true },
]} />`,
  },
  examples: {
    vanilla: [
      [`Truncated trail`, `<nav class="breadcrumb" aria-label="Breadcrumb">
  <ol class="breadcrumb-list">
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/">Home</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-ellipsis" aria-hidden="true">...</span></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/projects">Projects</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page">Billing</span></li>
  </ol>
</nav>`],
      [`Custom label`, `<nav class="breadcrumb" aria-label="Document path">
  <ol class="breadcrumb-list">
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/docs">Docs</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page">Components</span></li>
  </ol>
</nav>`],
    ],
    react: [
      [`Truncated trail`, `import { Breadcrumb } from "@nnavales/ui/react";

<Breadcrumb
  items={[
    { type: "page", label: "Home", href: "/" },
    { type: "ellipsis" },
    { type: "page", label: "Projects", href: "/projects" },
    { type: "page", label: "Billing", current: true },
  ]}
/>`],
      [`Custom label`, `import { Breadcrumb } from "@nnavales/ui/react";

<Breadcrumb
  aria-label="Document path"
  items={[
    { type: "page", label: "Docs", href: "/docs" },
    { type: "page", label: "Components", current: true },
  ]}
/>`],
    ],
    svelte: [
      [`Truncated trail`, `<script>
  import { Breadcrumb } from "@nnavales/ui/svelte";
</script>

<Breadcrumb items={[
  { type: "page", label: "Home", href: "/" },
  { type: "ellipsis" },
  { type: "page", label: "Projects", href: "/projects" },
  { type: "page", label: "Billing", current: true },
]} />`],
      [`Custom label`, `<script>
  import { Breadcrumb } from "@nnavales/ui/svelte";
</script>

<Breadcrumb
  aria-label="Document path"
  items={[
    { type: "page", label: "Docs", href: "/docs" },
    { type: "page", label: "Components", current: true },
  ]}
/>`],
    ],
  },
};
