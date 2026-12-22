export default {
  slug: "sidebar-layout",
  title: `Sidebar layout`,
  summary: `Combine Sidebar with a centered content column for an application shell.`,
  description: `This recipe shows a documentation layout. A Sidebar holds the navigation on the left, and the main column contains the page content inside Container.`,
  components: [
    `Sidebar`,
    `Container`,
    `Stack`,
  ],
  code: {
    vanilla: `<div class="cluster" style="align-items: stretch; min-height: 100dvh">
  <aside class="sidebar">
    <div class="sidebar-header"><span class="sidebar-title">Workspace</span></div>
    <nav class="sidebar-nav" aria-label="Main">
      <div class="sidebar-group">
        <button class="sidebar-group-label" type="button" aria-expanded="true">General</button>
        <div class="sidebar-group-content">
          <a class="sidebar-link" href="/dashboard" aria-current="page">Dashboard</a>
          <a class="sidebar-link" href="/projects">Projects</a>
        </div>
      </div>
      <div class="sidebar-group">
        <span class="sidebar-group-label">Settings</span>
        <div class="sidebar-group-content">
          <a class="sidebar-link" href="/settings/billing">Billing</a>
          <a class="sidebar-link" href="/settings/team">Team</a>
        </div>
      </div>
    </nav>
  </aside>
  <main class="container" style="flex: 1">
    <div class="stack">
      <h1>Dashboard</h1>
      <p>Welcome back. Review the latest activity.</p>
    </div>
  </main>
</div>
<script type="module">
  import { Sidebar } from "@nnavales/ui";
  Sidebar.init(document);
</script>`,
    react: `import { Container, Sidebar, SidebarGroup, SidebarLink, Stack } from "@nnavales/ui/react";

export function AppShell() {
  return (
    <div className="cluster" style={{ alignItems: "stretch", minHeight: "100dvh" }}>
      <Sidebar>
        <SidebarGroup label="General" defaultExpanded>
          <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
          <SidebarLink href="/projects">Projects</SidebarLink>
        </SidebarGroup>
        <SidebarGroup label="Settings">
          <SidebarLink href="/settings/billing">Billing</SidebarLink>
          <SidebarLink href="/settings/team">Team</SidebarLink>
        </SidebarGroup>
      </Sidebar>
      <main style={{ flex: 1 }}>
        <Container>
          <Stack>
            <h1>Dashboard</h1>
            <p>Welcome back. Review the latest activity.</p>
          </Stack>
        </Container>
      </main>
    </div>
  );
}`,
    svelte: `<script lang="ts">
  import { Container, Sidebar, SidebarGroup, SidebarLink, Stack } from "@nnavales/ui/svelte";
</script>

<div class="cluster" style="align-items: stretch; min-height: 100dvh">
  <Sidebar title="Workspace">
    <SidebarGroup label="General" defaultExpanded>
      <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
      <SidebarLink href="/projects">Projects</SidebarLink>
    </SidebarGroup>
    <SidebarGroup label="Settings">
      <SidebarLink href="/settings/billing">Billing</SidebarLink>
      <SidebarLink href="/settings/team">Team</SidebarLink>
    </SidebarGroup>
  </Sidebar>
  <main style="flex: 1">
    <Container>
      <Stack>
        <h1>Dashboard</h1>
        <p>Welcome back. Review the latest activity.</p>
      </Stack>
    </Container>
  </main>
</div>`,
  },
  notes: [
    `Keep one \`aria-label\` on the sidebar navigation and mark the active link with \`aria-current="page"\`.`,
    `Give each group one short label and a single level of links.`,
    `Keep the main content inside Container and Stack for consistent spacing.`,
    `On small screens the sidebar collapses. Toggle \`body[data-sidebar-open]\` to open it.`,
    `Change the group structure under a mounted sidebar by remounting it with a new key.`,
  ],
};
