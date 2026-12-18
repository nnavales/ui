import { forwardRef, useRef } from "react";
import type { TextareaHTMLAttributes } from "react";
import { Textarea as TextareaEngine } from "../../../system/dist/esm/components/textarea/textarea.js";
import { Icons } from "../../../system/dist/esm/components/icon/icons.js";
import { cx, mergeRefs, useUiComponent } from "./internal.js";

export type TextareaSize = "sm" | "md" | "lg";

export type TextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className"
> & {
  /** Visual size. */
  size?: TextareaSize;
  className?: string;
};

/**
 * Textarea with the engine's drag-to-resize grip. The wrapper and grip
 * are pre-rendered so the engine moves nothing. Changing `disabled`
 * remounts the subtree, because the engine reads it once at mount.
 * The ref is the native `<textarea>` element.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { size = "md", disabled = false, className, ...rest },
  ref,
) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useUiComponent(textareaRef, TextareaEngine, { remountKey: disabled });

  return (
    <div className="textarea-wrapper" key={disabled ? "disabled" : "enabled"}>
      <textarea
        ref={mergeRefs(textareaRef, ref ?? undefined)}
        className={cx("textarea", size !== "md" && `textarea-${size}`, className)}
        disabled={disabled}
        {...rest}
      />
      <span
        className="textarea-grip"
        data-icon="resize"
        aria-hidden="true"
        // Fixed glyph from the engine registry.
        dangerouslySetInnerHTML={{ __html: Icons.resize }}
      />
    </div>
  );
});
