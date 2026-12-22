export default {
  slug: "resizable",
  when: [
    `Use Resizable to split a view into two or more panels that users can resize.`,
    `Use it for code editors, file browsers, and comparison views.`,
  ],
  avoid: [
    `Do not use Resizable for content that fits in one column.`,
    `Do not nest Resizable groups more than one level deep.`,
  ],
  minimal: {
    vanilla: `<div class="resizable-group" style="height: 12rem">
  <div class="resizable-panel" data-default-size="40"><p>Left panel</p></div>
  <div class="resizable-handle resizable-handle-visible"></div>
  <div class="resizable-panel" data-default-size="60"><p>Right panel</p></div>
</div>
<script type="module">
  import { Resizable } from "@nnavales/ui";
  Resizable.init(document);
</script>`,
    react: `import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/react";

<ResizableGroup style={{ height: "12rem" }}>
  <ResizablePanel defaultSize={40}><p>Left panel</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={60}><p>Right panel</p></ResizablePanel>
</ResizableGroup>`,
    svelte: `<script>
  import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/svelte";
</script>

<ResizableGroup style="height: 12rem">
  <ResizablePanel defaultSize={40}><p>Left panel</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={60}><p>Right panel</p></ResizablePanel>
</ResizableGroup>`,
  },
  examples: {
    vanilla: [
      [`Vertical split`, `<div class="resizable-group resizable-vertical" style="height: 20rem">
  <div class="resizable-panel" data-default-size="35"><p>Top panel</p></div>
  <div class="resizable-handle"></div>
  <div class="resizable-panel" data-default-size="65"><p>Bottom panel</p></div>
</div>
<script type="module">
  import { Resizable } from "@nnavales/ui";
  Resizable.init(document);
</script>`],
      [`Three panels`, `<div class="resizable-group" style="height: 12rem">
  <div class="resizable-panel" data-default-size="25"><p>Sidebar</p></div>
  <div class="resizable-handle resizable-handle-visible"></div>
  <div class="resizable-panel" data-default-size="50"><p>Editor</p></div>
  <div class="resizable-handle resizable-handle-visible"></div>
  <div class="resizable-panel" data-default-size="25"><p>Preview</p></div>
</div>
<script type="module">
  import { Resizable } from "@nnavales/ui";
  Resizable.init(document);
</script>`],
    ],
    react: [
      [`Vertical split`, `import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/react";

<ResizableGroup vertical style={{ height: "20rem" }}>
  <ResizablePanel defaultSize={35}><p>Top panel</p></ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={65}><p>Bottom panel</p></ResizablePanel>
</ResizableGroup>`],
      [`Three panels`, `import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/react";

<ResizableGroup style={{ height: "12rem" }}>
  <ResizablePanel defaultSize={25}><p>Sidebar</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={50}><p>Editor</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={25}><p>Preview</p></ResizablePanel>
</ResizableGroup>`],
    ],
    svelte: [
      [`Vertical split`, `<script>
  import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/svelte";
</script>

<ResizableGroup vertical style="height: 20rem">
  <ResizablePanel defaultSize={35}><p>Top panel</p></ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={65}><p>Bottom panel</p></ResizablePanel>
</ResizableGroup>`],
      [`Three panels`, `<script>
  import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/svelte";
</script>

<ResizableGroup style="height: 12rem">
  <ResizablePanel defaultSize={25}><p>Sidebar</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={50}><p>Editor</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={25}><p>Preview</p></ResizablePanel>
</ResizableGroup>`],
    ],
  },
};
