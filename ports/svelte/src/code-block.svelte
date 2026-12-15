<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { CodeBlockController } from "../../../system/dist/esm/components/code-block/code-block.js";

  export type { CodeBlockController };

  export interface CodeBlockProps extends Omit<HTMLAttributes, "class" | "style"> {
    code: string;
    language?: string;
    filename?: string;
    lineNumbers?: boolean;
    /** Line range specifier such as "2-3", read by the engine. */
    highlight?: string;
    collapsedHeight?: number;
    header?: boolean;
    copy?: boolean;
    copyLabel?: string;
    controller?: ElementController<CodeBlockController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { CodeBlock as CodeBlockEngine } from "../../../system/dist/esm/components/code-block/code-block.js";
  import { cx, loadPeerModule } from "./internal.js";

  let {
    code,
    language,
    filename,
    lineNumbers = false,
    highlight,
    collapsedHeight,
    header = true,
    copy = true,
    copyLabel = "Copy",
    controller = $bindable(undefined),
    class: className,
    style,
    ...rest
  }: CodeBlockProps = $props();

  const structureKey = $derived(
    [code, language ?? "", highlight ?? "", collapsedHeight ?? "", lineNumbers ? 1 : 0].join(":"),
  );

  let host: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (!host) return;
    // Reading structureKey subscribes this effect to every structural
    // prop, so a source change remounts on a fresh subtree below.
    void structureKey;
    let cancelled = false;
    let instance: ElementController<CodeBlockController, HTMLElement> | null = null;

    void loadPeerModule("ui-library/prism.js", "Prism").then(() => {
      if (cancelled || !host?.isConnected) return;
      const [mounted] = CodeBlockEngine.init(host);
      instance = mounted ?? null;
      controller = instance ?? undefined;
    });

    return () => {
      cancelled = true;
      instance?.destroy();
      controller = undefined;
    };
  });

  const mergedStyle = $derived(
    [
      collapsedHeight !== undefined
        ? `--code-block-collapsed-height:${collapsedHeight}px`
        : null,
      typeof style === "string" ? style : null,
    ]
      .filter(Boolean)
      .join(";"),
  );
</script>

{#key structureKey}
  <div
    bind:this={host}
    class={cx(
      "code-block",
      lineNumbers && "line-numbers",
      !header && "no-header",
      className,
    )}
    style={mergedStyle}
    {...rest}
  >
    {#if header}
      <div class="code-block-header">
        {#if filename}
          <span class="code-block-filename">{filename}</span>
        {/if}
        {#if copy}
          <button type="button" class="code-block-copy" aria-label={copyLabel}></button>
        {/if}
      </div>
    {/if}
    <pre class="code-block-content">
      <code class={language ? `language-${language}` : undefined}>{code}</code>
      {#if highlight}
        <div class="line-highlight" data-line={highlight}></div>
      {/if}
    </pre>
  </div>
{/key}
