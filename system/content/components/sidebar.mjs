export default {
  slug: "sidebar",
  when: [
    `Use Sidebar to give an application a persistent navigation shell.`,
    `Use collapsible groups for sections with several links.`,
  ],
  avoid: [
    `Do not use Sidebar for in-page anchors. Use Toc instead.`,
    `Do not put primary page actions in the sidebar footer.`,
  ],
  minimal: {
    vanilla: `<aside class="sidebar">
  <div class="sidebar-header"><span class="sidebar-title">Workspace</span></div>
  <nav class="sidebar-nav" aria-label="Main">
    <div class="sidebar-group">
      <span class="sidebar-group-label">General</span>
      <div class="sidebar-group-content">
        <a class="sidebar-link" href="/dashboard" aria-current="page">Dashboard</a>
        <a class="sidebar-link" href="/projects">Projects</a>
      </div>
    </div>
  </nav>
</aside>
<script type="module">
  import { Sidebar } from "@nnavales/ui";
  Sidebar.init(document);
</script>`,
    react: `import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/react";

<Sidebar>
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
</Sidebar>`,
    svelte: `<script>
  import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/svelte";
</script>

<Sidebar title="Workspace">
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
</Sidebar>`,
  },
  examples: {
    vanilla: [
      [`Collapsible group`, `<aside class="sidebar">
  <div class="sidebar-header"><span class="sidebar-title">Docs</span></div>
  <nav class="sidebar-nav" aria-label="Docs">
    <div class="sidebar-group">
      <button class="sidebar-group-label" type="button" aria-expanded="true">Components</button>
      <div class="sidebar-group-content">
        <a class="sidebar-link" href="/components/button" aria-current="page">Button</a>
        <a class="sidebar-link" href="/components/dialog">Dialog</a>
      </div>
    </div>
  </nav>
  <div class="sidebar-footer"><span class="caption">Maintained by the UI team</span></div>
</aside>
<script type="module">
  import { Sidebar } from "@nnavales/ui";
  Sidebar.init(document);
</script>`],
      [`Actions in header`, `<aside class="sidebar">
  <div class="sidebar-header">
    <span class="sidebar-title">Workspace</span>
    <div class="sidebar-actions"><a class="btn btn-sm btn-ghost" href="/new">New</a></div>
  </div>
  <nav class="sidebar-nav" aria-label="Main">
    <div class="sidebar-group">
      <span class="sidebar-group-label">General</span>
      <div class="sidebar-group-content">
        <a class="sidebar-link" href="/dashboard">Dashboard</a>
      </div>
    </div>
  </nav>
</aside>
<script type="module">
  import { Sidebar } from "@nnavales/ui";
  Sidebar.init(document);
</script>`],
    ],
    react: [
      [`Multiple groups`, `import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/react";

<Sidebar>
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
  <SidebarGroup label="Settings">
    <SidebarLink href="/settings/billing">Billing</SidebarLink>
    <SidebarLink href="/settings/team">Team</SidebarLink>
  </SidebarGroup>
</Sidebar>`],
      [`Collapsed second group`, `import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/react";

<Sidebar>
  <SidebarGroup label="Guides">
    <SidebarLink href="/guides/start">Getting started</SidebarLink>
    <SidebarLink href="/guides/tokens">Tokens</SidebarLink>
  </SidebarGroup>
</Sidebar>`],
    ],
    svelte: [
      [`Multiple groups`, `<script>
  import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/svelte";
</script>

<Sidebar title="Workspace">
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
  <SidebarGroup label="Settings">
    <SidebarLink href="/settings/billing">Billing</SidebarLink>
    <SidebarLink href="/settings/team">Team</SidebarLink>
  </SidebarGroup>
</Sidebar>`],
      [`Collapsed second group`, `<script>
  import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/svelte";
</script>

<Sidebar title="Docs">
  <SidebarGroup label="Guides">
    <SidebarLink href="/guides/start">Getting started</SidebarLink>
    <SidebarLink href="/guides/tokens">Tokens</SidebarLink>
  </SidebarGroup>
</Sidebar>`],
    ],
  },
};
