import { forwardRef, useRef } from "react";
import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { Select as SelectEngine } from "../../../system/dist/esm/components/select/select.js";
import type {
  SelectChangeDetail,
  SelectController,
} from "../../../system/dist/esm/components/select/select.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { Glyph } from "./icon.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { SelectChangeDetail, SelectController };

export type SelectItemData = {
  value: string;
  label: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
};

export type SelectGroupData = {
  label: ReactNode;
  items: readonly SelectItemData[];
};

export type SelectProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  items?: readonly SelectItemData[];
  groups?: readonly SelectGroupData[];
  /** Custom content. Rendered inside the listbox instead of `items`/`groups`, using the documented classes. */
  children?: ReactNode;
  /** Controlled value. Synced through the engine controller when changed. */
  value?: string | null;
  defaultValue?: string | null;
  placeholder?: string;
  /** Accessible name for the trigger. */
  label?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchInputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type">;
  disabled?: boolean;
  invalid?: boolean;
  onValueChange?: (detail: SelectChangeDetail) => void;
  className?: string;
};

function itemSignature(item: SelectItemData): string {
  return `${item.value}:${item.selected ? 1 : 0}:${item.disabled ? 1 : 0}`;
}

/**
 * Select listbox rendered in the engine's canonical structure.
 * Item and group changes remount the subtree on a fresh DOM node,
 * because the engine moves list items into its own scroll wrapper
 * and caches them at mount. The ref exposes the engine controller.
 */
export const Select = forwardRef<ElementController<SelectController, HTMLElement>, SelectProps>(
  function Select(
    {
      items,
      groups,
      children,
      value,
      defaultValue,
      placeholder = "",
      label,
      searchable = false,
      searchPlaceholder,
      searchInputProps,
      disabled = false,
      invalid = false,
      onValueChange,
      className,
      ...rest
    },
    ref,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const controllerRef = useRef<ElementController<SelectController, HTMLElement> | null>(null);

    const allItems = groups ? groups.flatMap((group) => group.items) : (items ?? []);
    const initialValue =
      value ??
      defaultValue ??
      allItems.find((item) => item.selected)?.value ??
      null;
    const selectedItem = allItems.find((item) => item.value === initialValue);

    const structureKey = [
      groups
        ? groups
            .map((group) => group.items.map(itemSignature).join(","))
            .join("|")
        : allItems.map(itemSignature).join(","),
      searchable ? "search" : "",
      disabled ? "disabled" : "",
      invalid ? "invalid" : "",
      children ? "children" : "",
      placeholder,
    ].join(":");

    useUiComponent(hostRef, SelectEngine, {
      events: { selectchange: onValueChange },
      controllerRef: ref ?? undefined,
      onController: (controller) => {
        controllerRef.current = controller ?? null;
      },
      remountKey: structureKey,
    });

    useIsomorphicLayoutEffect(() => {
      if (value === undefined) return;
      const controller = controllerRef.current;
      if (controller && controller.getValue() !== value) controller.setValue(value);
    }, [value]);

    const renderItem = (item: SelectItemData): ReactNode => (
      <div
        key={item.value}
        className="select-item"
        data-value={item.value}
        aria-selected={item.value === initialValue || undefined}
        aria-disabled={item.disabled || undefined}
      >
        {item.icon}
        {item.label}
      </div>
    );

    return (
      <div
        key={structureKey}
        ref={hostRef}
        className={cx("select", className)}
        aria-disabled={disabled || undefined}
        aria-invalid={invalid || undefined}
        {...rest}
      >
        <button type="button" className="select-trigger" aria-label={label}>
          <span
            className="select-value"
            data-placeholder={selectedItem ? undefined : ""}
          >
            {selectedItem ? selectedItem.label : placeholder}
          </span>
        </button>
        <div className="select-content">
          {searchable ? (
            <div className="select-search">
              <Glyph name="search" className="select-search-icon" />
              <input
                className="input"
                type="search"
                placeholder={searchPlaceholder}
                {...searchInputProps}
              />
            </div>
          ) : null}
          {children ??
            (groups
              ? groups.map((group, index) => (
                  <div key={index} className="select-group">
                    <div className="select-group-label">{group.label}</div>
                    {group.items.map(renderItem)}
                  </div>
                ))
              : <div className="select-group">{allItems.map(renderItem)}</div>)}
        </div>
      </div>
    );
  },
);
