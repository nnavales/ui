export default {
  slug: "toc",
  when: [
    `Use Toc to list the sections of a long page and highlight the current one.`,
    `Place it in a sticky side column on documentation and article pages.`,
  ],
  avoid: [
    `Do not use Toc as the main site navigation. Use NavigationMenu or Sidebar instead.`,
    `Do not use Toc on short pages with fewer than three sections.`,
  ],
  minimal: {
    vanilla: `<nav class="toc" aria-label="On this page">
  <p class="toc-title">On this page</p>
  <ul class="toc-list">
    <li><a class="toc-link" href="#overview" aria-current="true">Overview</a></li>
    <li><a class="toc-link" href="#api">API</a></li>
    <li><a class="toc-link" href="#examples">Examples</a></li>
  </ul>
</nav>
<script type="module">
  import { Toc } from "@nnavales/ui";
  Toc.init(document);
</script>`,
    react: `import { Toc } from "@nnavales/ui/react";

<Toc
  title="On this page"
  items={[
    { id: "overview", label: "Overview" },
    { id: "api", label: "API" },
    { id: "examples", label: "Examples" },
  ]}
/>`,
    svelte: `<script>
  import { Toc } from "@nnavales/ui/svelte";
</script>

<Toc
  title="On this page"
  items={[
    { id: "overview", label: "Overview" },
    { id: "api", label: "API" },
    { id: "examples", label: "Examples" },
  ]}
/>`,
  },
  examples: {
    vanilla: [
      [`Nested sections`, `<nav class="toc" aria-label="Contents">
  <p class="toc-title">Contents</p>
  <ul class="toc-list">
    <li><a class="toc-link" href="#install">Install</a></li>
    <li><a class="toc-link" href="#install-vanilla">Vanilla</a></li>
    <li><a class="toc-link" href="#install-react">React</a></li>
  </ul>
</nav>
<script type="module">
  import { Toc } from "@nnavales/ui";
  Toc.init(document);
</script>`],
      [`Custom title`, `<nav class="toc" aria-label="Section index">
  <p class="toc-title">Section index</p>
  <ul class="toc-list">
    <li><a class="toc-link" href="#intro">Introduction</a></li>
    <li><a class="toc-link" href="#usage">Usage</a></li>
  </ul>
</nav>
<script type="module">
  import { Toc } from "@nnavales/ui";
  Toc.init(document);
</script>`],
    ],
    react: [
      [`Nested sections`, `import { Toc } from "@nnavales/ui/react";

<Toc
  title="Contents"
  items={[
    { id: "install", label: "Install", level: 2 },
    { id: "install-vanilla", label: "Vanilla", level: 3 },
    { id: "install-react", label: "React", level: 3 },
  ]}
/>`],
      [`Custom title`, `import { Toc } from "@nnavales/ui/react";

<Toc
  title="Section index"
  items={[
    { id: "intro", label: "Introduction" },
    { id: "usage", label: "Usage" },
  ]}
/>`],
    ],
    svelte: [
      [`Nested sections`, `<script>
  import { Toc } from "@nnavales/ui/svelte";
</script>

<Toc
  title="Contents"
  items={[
    { id: "install", label: "Install", level: 2 },
    { id: "install-vanilla", label: "Vanilla", level: 3 },
    { id: "install-react", label: "React", level: 3 },
  ]}
/>`],
      [`Custom title`, `<script>
  import { Toc } from "@nnavales/ui/svelte";
</script>

<Toc
  title="Section index"
  items={[
    { id: "intro", label: "Introduction" },
    { id: "usage", label: "Usage" },
  ]}
/>`],
    ],
  },
};
