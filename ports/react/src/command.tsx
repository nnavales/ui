import { forwardRef, useRef } from "react";
import type {
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react";
import { Command as CommandEngine } from "../../../system/dist/esm/components/command/command.js";
import type {
  CommandActionDetail,
  CommandController,
} from "../../../system/dist/esm/components/command/command.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { Glyph } from "./icon.js";
import { cx, useUiComponent } from "./internal.js";

export type { CommandActionDetail, CommandController };

export type CommandItemData = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type CommandGroupData = {
  label?: ReactNode;
  items: readonly CommandItemData[];
};

export type CommandProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Grouped entries rendered into the list. Ignored when `children` are provided. */
  groups?: readonly CommandGroupData[];
  /** Flat entries rendered into the list. Ignored when `children` are provided. */
  items?: readonly CommandItemData[];
  /** Custom list content, for example `CommandEntry` parts. Takes precedence over `groups` and `items`. */
  children?: ReactNode;
  footer?: ReactNode;
  emptyText?: string;
  placeholder?: string;
  inputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "value" | "onChange">;
  onAction?: (detail: CommandActionDetail) => void;
  className?: string;
};

function renderEntry(entry: CommandItemData, key: string): ReactNode {
  return (
    <div
      key={key}
      className="command-item"
      data-value={entry.value}
      aria-disabled={entry.disabled || undefined}
    >
      {entry.label}
    </div>
  );
}

/**
 * Command palette list with local filtering. Rendered in its canonical
 * search and list structure so the engine moves no nodes. Intended to
 * live inside `Modal` or `Dialog`, which the engine closes on action.
 * The search input is uncontrolled. The ref exposes the engine
 * controller.
 */
export const Command = forwardRef<
  ElementController<CommandController, HTMLElement>,
  CommandProps
>(function Command(
  {
    groups,
    items,
    children,
    footer,
    emptyText,
    placeholder,
    inputProps,
    onAction,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useUiComponent(hostRef, CommandEngine, {
    events: { commandaction: onAction },
    controllerRef: ref ?? undefined,
  });

  const listContent = children ? (
    children
  ) : groups ? (
    <>
      {groups.map((group, groupIndex) => (
        <div key={groupIndex} className="command-group">
          {group.label ? <div className="command-label">{group.label}</div> : null}
          {group.items.map((entry) => renderEntry(entry, `${groupIndex}:${entry.value}`))}
        </div>
      ))}
    </>
  ) : items ? (
    items.map((entry) => renderEntry(entry, entry.value))
  ) : null;

  const emptyLabel = emptyText ?? "No results found.";

  return (
    <div
      ref={hostRef}
      className={cx("command", className)}
      data-empty-text={emptyText}
      {...rest}
    >
      <div className="command-search">
        <Glyph name="search" className="command-search-icon" />
        <input
          className="input command-input"
          placeholder={placeholder}
          {...inputProps}
        />
      </div>
      <div className="command-list">
        {listContent}
        <div className="command-empty" hidden>
          {emptyLabel}
        </div>
      </div>
      {footer ? <div className="command-footer">{footer}</div> : null}
    </div>
  );
});

export type CommandEntryProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  value: string;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Single command entry for compositional use inside `Command`. */
export const CommandEntry = forwardRef<HTMLDivElement, CommandEntryProps>(
  function CommandEntry({ value, disabled = false, className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cx("command-item", className)}
        data-value={value}
        aria-disabled={disabled || undefined}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export type CommandGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  label?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export const CommandGroup = forwardRef<HTMLDivElement, CommandGroupProps>(
  function CommandGroup({ label, className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("command-group", className)} {...rest}>
        {label ? <div className="command-label">{label}</div> : null}
        {children}
      </div>
    );
  },
);
