import { forwardRef, useRef } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import { CodeBlock as CodeBlockEngine } from "../../../system/dist/esm/components/code-block/code-block.js";
import type { CodeBlockController } from "../../../system/dist/esm/components/code-block/code-block.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import {
  assignControllerRef,
  cx,
  loadPeerModule,
  useIsomorphicLayoutEffect,
} from "./internal.js";

export type { CodeBlockController };

export type CodeBlockProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "style"> & {
  code: string;
  language?: string;
  filename?: string;
  lineNumbers?: boolean;
  /** Line range specifier such as `"2-3"`, read by the engine. */
  highlight?: string;
  collapsedHeight?: number;
  header?: boolean;
  copy?: boolean;
  copyLabel?: string;
  style?: CSSProperties;
  className?: string;
};

/**
 * Syntax-highlighted code block. The source renders as plain text on
 * the server, then Prism rewrites it on the client. Source changes
 * remount the subtree, because highlighting replaces the code node's
 * children. The ref exposes the engine controller.
 */
export const CodeBlock = forwardRef<
  ElementController<CodeBlockController, HTMLElement>,
  CodeBlockProps
>(function CodeBlock(
  {
    code,
    language,
    filename,
    lineNumbers = false,
    highlight,
    collapsedHeight,
    header = true,
    copy = true,
    copyLabel = "Copy",
    style,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  const structureKey = [code, language ?? "", highlight ?? "", collapsedHeight ?? "", lineNumbers ? 1 : 0].join(":");

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let controller: ElementController<CodeBlockController, HTMLElement> | null = null;

    void loadPeerModule("@nnavales/ui/prism.js", "Prism").then(() => {
      if (cancelled || !host.isConnected) return;
      const [mounted] = CodeBlockEngine.init(host);
      controller = mounted ?? null;
      assignControllerRef(ref ?? undefined, controller);
    });

    return () => {
      cancelled = true;
      controller?.destroy();
      assignControllerRef(ref ?? undefined, null);
    };
    // Prism must be present before init, and the subtree remounts on
    // structureKey, so this intentionally runs per structure change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [structureKey]);

  const mergedStyle = {
    ...style,
    ...(collapsedHeight !== undefined
      ? { "--code-block-collapsed-height": `${collapsedHeight}px` }
      : {}),
  } as CSSProperties;

  return (
    <div
      key={structureKey}
      ref={hostRef}
      className={cx(
        "code-block",
        lineNumbers && "line-numbers",
        !header && "no-header",
        className,
      )}
      style={mergedStyle}
      {...rest}
    >
      {header ? (
        <div className="code-block-header">
          {filename ? <span className="code-block-filename">{filename}</span> : null}
          {copy ? (
            <button type="button" className="code-block-copy" aria-label={copyLabel} />
          ) : null}
        </div>
      ) : null}
      <pre className="code-block-content">
        <code className={language ? `language-${language}` : undefined}>{code}</code>
        {highlight ? <div className="line-highlight" data-line={highlight} /> : null}
      </pre>
    </div>
  );
});
