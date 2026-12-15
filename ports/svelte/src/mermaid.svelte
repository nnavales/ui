<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { MermaidController } from "../../../system/dist/esm/components/mermaid/mermaid.js";

  export type { MermaidController };

  export interface MermaidProps extends Omit<HTMLAttributes, "class"> {
    source: string;
    controller?: ElementController<MermaidController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Mermaid as MermaidEngine } from "../../../system/dist/esm/components/mermaid/mermaid.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    source,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: MermaidProps = $props();

  const mount = createUiAction(MermaidEngine);

  let firstSync = true;
  $effect(() => {
    if (firstSync) {
      firstSync = false;
      return;
    }
    if (!source || !controller) return;
    void controller.render();
  });
</script>

<div
  class={cx("mermaid", className)}
  use:mount={{
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  <pre class="mermaid-source">{source}</pre>
  <div class="mermaid-render"></div>
</div>
