export default {
  slug: "mermaid",
  when: [
    `Use Mermaid to render a diagram from Mermaid source text in documentation.`,
    `Use it for flow charts, sequence diagrams, and architecture sketches.`,
  ],
  avoid: [
    `Do not use Mermaid for an interactive diagram. Render an SVG or canvas component instead.`,
    `Do not use Mermaid for a simple icon or illustration.`,
  ],
  minimal: {
    vanilla: `<div class="mermaid" aria-label="Deploy flow">
  <pre class="mermaid-source">graph TD; A--Build--&gt;B; B--Deploy--&gt;C;</pre>
  <div class="mermaid-render"></div>
</div>
<script type="module">
  import { Mermaid } from "@nnavales/ui";
  Mermaid.init(document);
</script>`,
    react: `import { Mermaid } from "@nnavales/ui/react";

<Mermaid source="graph TD; A-->B; B-->C;" />`,
    svelte: `<script>
  import { Mermaid } from "@nnavales/ui/svelte";
</script>

<Mermaid source="graph TD; A-->B; B-->C;" />`,
  },
  examples: {
    vanilla: [
      [`Sequence diagram`, `<div class="mermaid" aria-label="Sign in flow">
  <pre class="mermaid-source">sequenceDiagram
    User->>App: Submit email
    App->>API: Verify user
    API-->>App: Token
    App-->>User: Open dashboard</pre>
  <div class="mermaid-render"></div>
</div>
<script type="module">
  import { Mermaid } from "@nnavales/ui";
  Mermaid.init(document);
</script>`],
      [`Explicit theme`, `<div class="mermaid" data-theme="dark" aria-label="Data flow">
  <pre class="mermaid-source">graph LR; A--Collect--&gt;B; B--Store--&gt;C;</pre>
  <div class="mermaid-render"></div>
</div>
<script type="module">
  import { Mermaid } from "@nnavales/ui";
  Mermaid.init(document);
</script>`],
    ],
    react: [
      [`Sequence diagram`, `import { Mermaid } from "@nnavales/ui/react";

<Mermaid source={"sequenceDiagram
User->>App: Submit email
App->>API: Verify user
API-->>App: Token"} />`],
      [`Explicit theme`, `import { Mermaid } from "@nnavales/ui/react";

<Mermaid data-theme="dark" source="graph LR; A-->B; B-->C;" />`],
    ],
    svelte: [
      [`Sequence diagram`, `<script>
  import { Mermaid } from "@nnavales/ui/svelte";
</script>

<Mermaid source={"sequenceDiagram
User->>App: Submit email
App->>API: Verify user
API-->>App: Token"} />`],
      [`Explicit theme`, `<script>
  import { Mermaid } from "@nnavales/ui/svelte";
</script>

<Mermaid data-theme="dark" source="graph LR; A-->B; B-->C;" />`],
    ],
  },
};
