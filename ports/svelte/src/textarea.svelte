<script lang="ts" module>
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { TextareaController } from "../../../system/dist/esm/components/textarea/textarea.js";

  export type { TextareaController };

  export type TextareaSize = "sm" | "md" | "lg";

  export interface TextareaProps extends Omit<HTMLTextareaAttributes, "class"> {
    /** Visual size. */
    size?: TextareaSize;
    /** Internal controller. */
    controller?: ElementController<TextareaController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Textarea as TextareaEngine } from "../../../system/dist/esm/components/textarea/textarea.js";
  import { Icons } from "./icon.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    size = "md",
    disabled = false,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: TextareaProps = $props();

  const mount = createUiAction(TextareaEngine);
</script>

{#key disabled ? "disabled" : "enabled"}
  <div class="textarea-wrapper">
    <textarea
      class={cx("textarea", size !== "md" && `textarea-${size}`, className)}
      {disabled}
      use:mount={{
        onController: (c) => {
          controller = c;
        },
        remountKey: disabled,
      }}
      {...rest}
    ></textarea>
    <span
      class="textarea-grip"
      data-icon="resize"
      aria-hidden="true"
      // Fixed glyph from the engine registry.
      onpointerdown={(event) => event.preventDefault()}
    >
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- static registry glyph -->
      {@html Icons.resize}
    </span>
  </div>
{/key}
