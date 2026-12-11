import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { emit, findAll } from "../../internal/dom.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";

export type DataTableSortDirection = "ascending" | "descending" | null;

export type DataTableSortChangeDetail = {
  key: string | null;
  direction: DataTableSortDirection;
};

export type DataTableSelectionChangeDetail = {
  selectedIds: string[];
};

export type DataTableRowActionDetail = {
  action: string;
  id: string;
};

export type DataTableLoadMoreDetail = Record<string, never>;

export type DataTableSavedDetail = {
  id: string;
  values: Record<string, string>;
};

export type DataTableController = ComponentController & {
  setSort(key: string | null, direction: DataTableSortDirection): void;
  getSort(): { key: string | null; direction: DataTableSortDirection };
  getSelectedIds(): string[];
  setSelectedIds(ids: string[]): void;
  clearSelection(): void;
  highlight(ids: string[]): void;
  startEdit(id: string): void;
  cancelEdit(): void;
  scrollToTop(): void;
};

export type DataTableApi = ComponentApi<HTMLElement, DataTableController>;

const HIGHLIGHT_MS = 3000;

function mount(host: HTMLElement): DataTableController {
  const lang = resolveLocale(host).language;
  const listeners: Array<() => void> = [];
  let destroyed = false;
  let lastCheckedRow: HTMLElement | null = null;
  let pendingShift = false;
  let highlightTimer: ReturnType<typeof setTimeout> | undefined;
  let editingRow: HTMLElement | null = null;
  let editingSnapshot: Map<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, string> | null = null;

  const scrollBox = host.querySelector<HTMLElement>(".data-table-scroll");
  const head = host.querySelector<HTMLElement>(".data-table-head");
  const body = host.querySelector<HTMLElement>(".data-table-body");
  const bar = host.querySelector<HTMLElement>(".data-table-bar");
  const toTop = host.querySelector<HTMLElement>(".data-table-to-top");
  const selectAll = head?.querySelector<HTMLInputElement>("input[type='checkbox']") ?? null;

  const rowId = (row: HTMLElement): string => row.dataset.id ?? "";

  const rows = (): HTMLElement[] =>
    body ? findAll<HTMLElement>(body, ".data-table-row") : [];

  const rowCheckbox = (row: HTMLElement): HTMLInputElement | null =>
    row.querySelector<HTMLInputElement>("input[type='checkbox']");

  const selectedRows = (): HTMLElement[] => rows().filter((row) => rowCheckbox(row)?.checked);

  const syncBar = (): void => {
    const selected = selectedRows();
    if (bar) bar.hidden = selected.length === 0;
    const countEl = bar?.querySelector<HTMLElement>(".data-table-bar-count");
    if (countEl && bar && !bar.hidden) {
      const label = t("dataTable.selectedCount", lang).replace("{count}", String(selected.length));
      countEl.textContent = label;
    }
    if (selectAll) {
      const all = rows();
      const checked = selected.length;
      selectAll.checked = all.length > 0 && checked === all.length;
      selectAll.indeterminate = checked > 0 && checked < all.length;
    }
  };

  const setRowSelected = (row: HTMLElement, selected: boolean): void => {
    const box = rowCheckbox(row);
    if (box) box.checked = selected;
    if (selected) row.setAttribute("data-selected", "true");
    else row.removeAttribute("data-selected");
  };

  const clearSelection = (): void => {
    for (const row of rows()) setRowSelected(row, false);
    lastCheckedRow = null;
    syncBar();
    emit<DataTableSelectionChangeDetail>(host, "datatableselectionchange", { selectedIds: [] });
  };

  const applyRange = (from: HTMLElement, to: HTMLElement, selected: boolean): void => {
    const all = rows();
    const start = Math.min(all.indexOf(from), all.indexOf(to));
    const end = Math.max(all.indexOf(from), all.indexOf(to));
    if (start < 0 || end < 0) return;
    for (let i = start; i <= end; i += 1) setRowSelected(all[i], selected);
    syncBar();
    emit<DataTableSelectionChangeDetail>(host, "datatableselectionchange", {
      selectedIds: selectedRows().map(rowId).filter(Boolean),
    });
  };

  // --- Sorting: desc -> asc -> none, one active column -------------------
  const sortKeyOf = (button: HTMLElement): string | null => {
    const th = button.closest<HTMLElement>("th");
    return th?.dataset.sortKey ?? button.dataset.sortKey ?? th?.dataset.key ?? null;
  };

  const setSort = (key: string | null, direction: DataTableSortDirection): void => {
    for (const th of findAll<HTMLElement>(head ?? host, "th[data-sort-key]")) {
      const thKey = th.dataset.sortKey ?? "";
      if (key && thKey === key && direction) {
        th.setAttribute("aria-sort", direction);
      } else {
        th.removeAttribute("aria-sort");
      }
    }
    emit<DataTableSortChangeDetail>(host, "datatablesortchange", { key, direction });
  };

  const getSort = (): { key: string | null; direction: DataTableSortDirection } => {
    for (const th of findAll<HTMLElement>(head ?? host, "th[data-sort-key]")) {
      const dir = th.getAttribute("aria-sort");
      if (dir === "ascending" || dir === "descending") {
        return { key: th.dataset.sortKey ?? null, direction: dir };
      }
    }
    return { key: null, direction: null };
  };

  const onSortClick = (event: MouseEvent): void => {
    const button = (event.target as Element | null)?.closest<HTMLElement>(".data-table-sort");
    if (!button) return;
    const key = sortKeyOf(button);
    if (!key) return;
    const current = getSort();
    if (current.key !== key) setSort(key, "descending");
    else if (current.direction === "descending") setSort(key, "ascending");
    else if (current.direction === "ascending") setSort(null, null);
    else setSort(key, "descending");
  };
  head?.addEventListener("click", onSortClick);
  if (head) listeners.push(() => head.removeEventListener("click", onSortClick));

  // --- Selection ----------------------------------------------------------
  const onBodyChange = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type !== "checkbox") return;
    const row = target.closest<HTMLElement>(".data-table-row");
    if (!row) return;
    if (pendingShift && lastCheckedRow && lastCheckedRow !== row) {
      const rangeRows = (() => {
        const all = rows();
        const start = Math.min(all.indexOf(lastCheckedRow), all.indexOf(row));
        const end = Math.max(all.indexOf(lastCheckedRow), all.indexOf(row));
        return all.slice(start, end + 1);
      })();
      const allSelected = rangeRows.every((r) => rowCheckbox(r)?.checked);
      applyRange(lastCheckedRow, row, !allSelected);
    } else {
      setRowSelected(row, target.checked);
      syncBar();
      emit<DataTableSelectionChangeDetail>(host, "datatableselectionchange", {
        selectedIds: selectedRows().map(rowId).filter(Boolean),
      });
    }
    lastCheckedRow = row;
    pendingShift = false;
  };
  // `change` carries no modifier keys; capture Shift on the preceding click.
  const onBodyClick = (event: MouseEvent): void => {
    const target = event.target;
    pendingShift =
      target instanceof HTMLInputElement && target.type === "checkbox"
        ? event.shiftKey
        : false;
  };
  body?.addEventListener("click", onBodyClick);
  if (body) listeners.push(() => body.removeEventListener("click", onBodyClick));
  body?.addEventListener("change", onBodyChange);
  if (body) listeners.push(() => body.removeEventListener("change", onBodyChange));

  if (selectAll) {
    const onSelectAll = (): void => {
      const all = rows();
      const target = !all.every((row) => rowCheckbox(row)?.checked);
      for (const row of all) setRowSelected(row, target);
      lastCheckedRow = null;
      syncBar();
      emit<DataTableSelectionChangeDetail>(host, "datatableselectionchange", {
        selectedIds: selectedRows().map(rowId).filter(Boolean),
      });
    };
    selectAll.addEventListener("change", onSelectAll);
    listeners.push(() => selectAll.removeEventListener("change", onSelectAll));
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    if (destroyed) return;
    if (event.key === "Escape") {
      if (editingRow) {
        cancelEdit();
        return;
      }
      clearSelection();
    }
    if (editingRow && event.key === "Enter") {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest(".data-table-row[data-editing]")) {
        event.preventDefault();
        saveEdit();
      }
    }
  };
  host.addEventListener("keydown", onKeyDown);
  listeners.push(() => host.removeEventListener("keydown", onKeyDown));

  // --- Row actions ---------------------------------------------------------
  const onActionClick = (event: MouseEvent): void => {
    const button = (event.target as Element | null)?.closest<HTMLElement>("[data-action]");
    if (!button) return;
    const row = button.closest<HTMLElement>(".data-table-row");
    const id = row ? rowId(row) : "";
    const action = button.dataset.action ?? "";
    if (action === "edit") {
      startEdit(id);
      return;
    }
    if (action === "cancel-edit") {
      cancelEdit();
      return;
    }
    if (action === "save-edit") {
      saveEdit();
      return;
    }
    emit<DataTableRowActionDetail>(host, "datatableaction", { action, id });
  };
  host.addEventListener("click", onActionClick);
  listeners.push(() => host.removeEventListener("click", onActionClick));

  // --- Infinite scroll + back to top ---------------------------------------
  const sentinel = document.createElement("div");
  sentinel.className = "data-table-sentinel";
  sentinel.setAttribute("aria-hidden", "true");
  sentinel.style.height = "1px";
  if (scrollBox) scrollBox.append(sentinel);

  const emitLoadMore = (): void => {
    if (destroyed) return;
    emit<DataTableLoadMoreDetail>(host, "datatableloadmore", {});
  };

  let loadMoreObserver: IntersectionObserver | null = null;
  if (scrollBox && "IntersectionObserver" in window) {
    loadMoreObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) emitLoadMore();
      },
      { root: scrollBox, rootMargin: "200px" },
    );
    loadMoreObserver.observe(sentinel);
  }

  const scrollToTop = (): void => {
    scrollBox?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onScroll = (): void => {
    if (!scrollBox || !toTop) return;
    toTop.hidden = scrollBox.scrollTop <= scrollBox.clientHeight;
  };
  scrollBox?.addEventListener("scroll", onScroll, { passive: true });
  if (scrollBox) listeners.push(() => scrollBox.removeEventListener("scroll", onScroll));

  if (toTop) {
    const onToTop = (): void => scrollToTop();
    toTop.addEventListener("click", onToTop);
    listeners.push(() => toTop.removeEventListener("click", onToTop));
  }
  onScroll();

  // --- Inline editing -------------------------------------------------------
  const editableOf = (row: HTMLElement): Array<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> =>
    findAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      row,
      "input.input, textarea.input, select.native-select, input[data-edit-field], select[data-edit-field], textarea[data-edit-field]",
    );

  const isDirty = (): boolean => {
    if (!editingRow || !editingSnapshot) return false;
    let dirty = false;
    editingSnapshot.forEach((original, input) => {
      if (input.value !== original) dirty = true;
    });
    return dirty;
  };

  const syncSaveButton = (): void => {
    if (!editingRow) return;
    const save = editingRow.querySelector<HTMLButtonElement>("[data-action='save-edit']");
    if (save) save.disabled = !isDirty();
  };

  function cancelEdit(): void {
    if (!editingRow) return;
    if (editingSnapshot) {
      editingSnapshot.forEach((original, input) => {
        input.value = original;
      });
    }
    editingRow.removeAttribute("data-editing");
    editingRow = null;
    editingSnapshot = null;
  }

  function saveEdit(): void {
    if (!editingRow) return;
    if (editingSnapshot && !isDirty()) {
      cancelEdit();
      return;
    }
    const id = rowId(editingRow);
    const values: Record<string, string> = {};
    for (const input of editableOf(editingRow)) {
      const field = (input as HTMLElement).dataset.editField ?? input.name ?? "";
      if (field) values[field] = input.value;
    }
    const row = editingRow;
    row.removeAttribute("data-editing");
    editingRow = null;
    editingSnapshot = null;
    emit<DataTableSavedDetail>(host, "datatablesaved", { id, values });
  }

  function startEdit(id: string): void {
    if (editingRow) cancelEdit();
    const row = rows().find((candidate) => rowId(candidate) === id);
    if (!row) return;
    editingRow = row;
    row.setAttribute("data-editing", "true");
    editingSnapshot = new Map();
    for (const input of editableOf(row)) {
      editingSnapshot.set(input, input.value);
    }
    syncSaveButton();
    const first = editableOf(row)[0];
    first?.focus();
    if (first instanceof HTMLInputElement || first instanceof HTMLTextAreaElement) first.select();
  }

  const onEditInput = (): void => {
    if (editingRow) syncSaveButton();
  };
  host.addEventListener("input", onEditInput);
  host.addEventListener("change", onEditInput);
  listeners.push(() => host.removeEventListener("input", onEditInput));
  listeners.push(() => host.removeEventListener("change", onEditInput));

  // A row rendered already in edit form (data-editing) is adopted as-is:
  // its current values become the snapshot a cancel restores.
  const preEditing = rows().find((row) => row.hasAttribute("data-editing"));
  if (preEditing) {
    editingRow = preEditing;
    editingSnapshot = new Map();
    for (const input of editableOf(preEditing)) {
      editingSnapshot.set(input, input.value);
    }
    syncSaveButton();
  }

  const highlight = (ids: string[]): void => {
    for (const row of rows()) row.removeAttribute("data-highlighted");
    if (highlightTimer) {
      clearTimeout(highlightTimer);
      highlightTimer = undefined;
    }
    if (!ids.length) return;
    const wanted = new Set(ids);
    for (const row of rows()) {
      if (wanted.has(rowId(row))) row.setAttribute("data-highlighted", "true");
    }
    highlightTimer = setTimeout(() => {
      highlightTimer = undefined;
      if (destroyed) return;
      for (const row of rows()) row.removeAttribute("data-highlighted");
    }, HIGHLIGHT_MS);
  };

  // Header and body are sibling tables; keep their widths identical so
  // columns line up even when the body scrollport loses scrollbar width.
  const headTable = head?.querySelector("table");
  const bodyTable = body?.closest("table");
  if (headTable && bodyTable && "ResizeObserver" in window) {
    const syncWidths = (): void => {
      headTable.style.width = `${bodyTable.getBoundingClientRect().width}px`;
    };
    const widthObserver = new ResizeObserver(syncWidths);
    widthObserver.observe(bodyTable);
    syncWidths();
    listeners.push(() => {
      widthObserver.disconnect();
      headTable.style.width = "";
    });
  }

  syncBar();

  return {
    setSort,
    getSort,
    getSelectedIds(): string[] {
      return selectedRows().map(rowId).filter(Boolean);
    },
    setSelectedIds(ids: string[]): void {
      const wanted = new Set(ids);
      for (const row of rows()) setRowSelected(row, wanted.has(rowId(row)));
      syncBar();
    },
    clearSelection,
    highlight,
    startEdit,
    cancelEdit,
    scrollToTop,
    destroy(): void {
      destroyed = true;
      if (highlightTimer) clearTimeout(highlightTimer);
      loadMoreObserver?.disconnect();
      sentinel.remove();
      for (const remove of listeners) remove();
      listeners.length = 0;
    },
  };
}

const component = createComponent<HTMLElement, DataTableController>(".data-table", mount);

function init(root: ParentNode = document): ElementController<DataTableController>[] {
  return component.init(root);
}

function destroy(root: ParentNode = document): void {
  component.destroy(root);
}

export const DataTable: DataTableApi = { init, of: component.of, destroy };
