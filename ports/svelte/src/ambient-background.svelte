<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    AmbientBackgroundOptions,
    AmbientComponent,
    AmbientHost,
  } from "../../../system/dist/esm/components/ambient-background/ambient-background.js";

  export type { AmbientBackgroundOptions, AmbientComponent, AmbientHost };

  export interface AmbientBackgroundProps extends Omit<HTMLAttributes, "class"> {
    accent?: string | null;
    controller?: ElementController<AmbientComponent, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { AmbientBackground as AmbientBackgroundEngine } from "../../../system/dist/esm/components/ambient-background/ambient-background.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    accent,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: AmbientBackgroundProps = $props();

  const mount = createUiAction(AmbientBackgroundEngine);

  $effect(() => {
    if (accent !== undefined) controller?.setAccent(accent);
  });
</script>

<section
  class={cx("hero", className)}
  data-accent={accent ?? undefined}
  use:mount={{
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  {@render children?.()}
</section>
