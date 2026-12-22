export default {
  slug: "scroll-area",
  when: [
    `Use ScrollArea to contain long content in a bounded region with its own scrollbar.`,
    `Use it for logs, side panels, code lists, and long menus that must not grow the page.`,
  ],
  avoid: [
    `Do not use ScrollArea on the page root. Use normal document scrolling.`,
    `Do not set both orientations to scroll unless the content really overflows in both axes.`,
  ],
  minimal: {
    vanilla: `<div class="scroll-area" style="max-height: calc(var(--u) * 40)">
  <p>Scrollable content</p>
</div>
<script type="module">
  import { ScrollArea } from "@nnavales/ui";
  ScrollArea.init(document);
</script>`,
    react: `import { ScrollArea } from "@nnavales/ui/react";

<ScrollArea style={{ maxHeight: "calc(var(--u) * 40)" }}>
  <p>Scrollable content</p>
</ScrollArea>`,
    svelte: `<script>
  import { ScrollArea } from "@nnavales/ui/svelte";
</script>

<ScrollArea style="max-height: calc(var(--u) * 40)">
  <p>Scrollable content</p>
</ScrollArea>`,
  },
  examples: {
    vanilla: [
      [`Vertical list`, `<div class="scroll-area" style="max-height: calc(var(--u) * 32)">
  <ul>
    <li>First entry</li>
    <li>Second entry</li>
    <li>Third entry</li>
    <li>Fourth entry</li>
  </ul>
</div>
<script type="module">
  import { ScrollArea } from "@nnavales/ui";
  ScrollArea.init(document);
</script>`],
      [`Horizontal row`, `<div class="scroll-area" aria-orientation="horizontal" style="max-width: calc(var(--u) * 80)">
  <div class="cluster">
    <span class="badge">Alpha</span>
    <span class="badge">Beta</span>
    <span class="badge">Gamma</span>
    <span class="badge">Delta</span>
  </div>
</div>
<script type="module">
  import { ScrollArea } from "@nnavales/ui";
  ScrollArea.init(document);
</script>`],
    ],
    react: [
      [`Vertical list`, `import { ScrollArea } from "@nnavales/ui/react";

<ScrollArea style={{ maxHeight: "calc(var(--u) * 32)" }}>
  <ul>
    <li>First entry</li>
    <li>Second entry</li>
    <li>Third entry</li>
    <li>Fourth entry</li>
  </ul>
</ScrollArea>`],
      [`Horizontal row`, `import { Badge, Cluster, ScrollArea } from "@nnavales/ui/react";

<ScrollArea orientation="horizontal" style={{ maxWidth: "calc(var(--u) * 80)" }}>
  <Cluster>
    <Badge>Alpha</Badge>
    <Badge>Beta</Badge>
    <Badge>Gamma</Badge>
    <Badge>Delta</Badge>
  </Cluster>
</ScrollArea>`],
    ],
    svelte: [
      [`Vertical list`, `<script>
  import { ScrollArea } from "@nnavales/ui/svelte";
</script>

<ScrollArea style="max-height: calc(var(--u) * 32)">
  <ul>
    <li>First entry</li>
    <li>Second entry</li>
    <li>Third entry</li>
    <li>Fourth entry</li>
  </ul>
</ScrollArea>`],
      [`Horizontal row`, `<script>
  import { Badge, Cluster, ScrollArea } from "@nnavales/ui/svelte";
</script>

<ScrollArea orientation="horizontal" style="max-width: calc(var(--u) * 80)">
  <Cluster>
    <Badge>Alpha</Badge>
    <Badge>Beta</Badge>
    <Badge>Gamma</Badge>
    <Badge>Delta</Badge>
  </Cluster>
</ScrollArea>`],
    ],
  },
};
