<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { DocDocument } from "../../../system/dist/esm/components/doc/doc.js";

  export type {
    DocApi,
    DocAuthor,
    DocBlock,
    DocChartBlock,
    DocCodeBlock,
    DocDividerBlock,
    DocDocument,
    DocHeader,
    DocHeadingBlock,
    DocHtmlBlock,
    DocImageBlock,
    DocListBlock,
    DocMermaidBlock,
    DocMetadata,
    DocParagraphBlock,
    DocSection,
    DocTableBlock,
    PageBreakable,
  } from "../../../system/dist/esm/components/doc/doc.js";

  export interface DocProps extends Omit<HTMLAttributes, "class"> {
    /** Document model rendered by the engine. Memoize it: a new identity re-renders the whole page. */
    document: DocDocument;
    class?: string;
  }
</script>

<script lang="ts">
  import { Doc as DocEngine } from "../../../system/dist/esm/components/doc/doc.js";
  import { AmbientBackground as AmbientBackgroundEngine } from "../../../system/dist/esm/components/ambient-background/ambient-background.js";
  import { CodeBlock as CodeBlockEngine } from "../../../system/dist/esm/components/code-block/code-block.js";
  import { Mermaid as MermaidEngine } from "../../../system/dist/esm/components/mermaid/mermaid.js";
  import { Chart as ChartEngine } from "../../../system/dist/esm/components/chart/chart.js";
  import { cx, loadPeerModule } from "./internal.js";

  let {
    document: docDocument,
    class: className,
    ...rest
  }: DocProps = $props();

  let host: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (!host) return;
    let cancelled = false;
    let page: HTMLElement | null = null;

    // Charts and highlighted code inside the document need their peers
    // loaded before the engine mounts. Load failures still mount: the
    // engine renders its own degraded states for missing peers.
    void Promise.allSettled([
      loadPeerModule("@nnavales/ui/echarts.js", "echarts"),
      loadPeerModule("@nnavales/ui/prism.js", "Prism"),
    ]).then(() => {
      if (cancelled || !host?.isConnected) return;
      page = DocEngine.mount(host, docDocument);
    });

    return () => {
      cancelled = true;
      if (!page) return;
      AmbientBackgroundEngine.destroy(page);
      CodeBlockEngine.destroy(page);
      MermaidEngine.destroy(page);
      ChartEngine.destroy(page);
      page.remove();
    };
  });
</script>

<div bind:this={host} class={cx(className)} {...rest}></div>
