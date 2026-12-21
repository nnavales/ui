import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { emit, findAll } from "../../internal/dom.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";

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

export type DataTableSortComparator = (a: HTMLElement, b: HTMLElement) => number;

export type DataTableController = ComponentController & {
  setSortComparators(comparators: Partial<Record<string, DataTableSortComparator>>): void;
  setSort(key: string | null, direction: DataTableSortDirection): void;
  getSort(): { key: string | null; direction: DataTableSortDirection };
  getSelectedIds(): string[];
  setSelectedIds(ids: string[]): void;
  clearSelection(): void;
  highlight(ids: string[]): void;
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

  const scrollBox = host.querySelector<HTMLElement>(".data-table-scroll");
  const head = host.querySelector<HTMLElement>("thead");
  const body = host.querySelector<HTMLElement>("tbody");
  const toTop = host.querySelector<HTMLElement>(".data-table-to-top");
  const selectAll = head?.querySelector<HTMLInputElement>("input[type='checkbox']") ?? null;

  // The options column carries no visible header text (its label depends
  // on the table's language); give it the localized name for AT instead.
  const optionsHead = head?.querySelector<HTMLElement>("th[data-options]");
  if (optionsHead && !optionsHead.textContent.trim()) {
    optionsHead.setAttribute("aria-label", t("dataTable.options", lang));
  }

  // Inject default sort icon when the user didn't provide one.
  for (const btn of findAll<HTMLElement>(head ?? host, ".data-table-sort")) {
    if (btn.querySelector(".data-table-sort-icon")) continue;
    const icon = document.createElement("span");
    icon.className = "data-table-sort-icon";
    icon.setAttribute("data-icon", "sort");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = Icons.sort;
    btn.append(icon);
  }

  const rowId = (row: HTMLElement): string => row.dataset.id ?? "";

  const rows = (): HTMLElement[] =>
    body ? findAll<HTMLElement>(body, "tr") : [];

  const rowCheckbox = (row: HTMLElement): HTMLInputElement | null =>
    row.querySelector<HTMLInputElement>("input[type='checkbox']");

  const selectedRows = (): HTMLElement[] => rows().filter((row) => rowCheckbox(row)?.checked);

  const syncSelectAll = (): void => {
    if (!selectAll) return;
    const all = rows();
    const checked = selectedRows().length;
    selectAll.checked = all.length > 0 && checked === all.length;
    selectAll.indeterminate = checked > 0 && checked < all.length;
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
    syncSelectAll();
    emit<DataTableSelectionChangeDetail>(host, "datatableselectionchange", { selectedIds: [] });
  };

  const applyRange = (from: HTMLElement, to: HTMLElement, selected: boolean): void => {
    const all = rows();
    const start = Math.min(all.indexOf(from), all.indexOf(to));
    const end = Math.max(all.indexOf(from), all.indexOf(to));
    if (start < 0 || end < 0) return;
    for (let i = start; i <= end; i += 1) setRowSelected(all[i], selected);
    syncSelectAll();
    emit<DataTableSelectionChangeDetail>(host, "datatableselectionchange", {
      selectedIds: selectedRows().map(rowId).filter(Boolean),
    });
  };

  // --- Sorting: desc -> asc -> none, one active column -------------------
  // The consumer supplies the sort method per column; with a comparator
  // registered the controller reorders the rows itself, otherwise it
  // only tracks aria-sort and emits for the consumer to re-render.
  const sortKeyOf = (th: HTMLElement): string | null => th.dataset.sortKey ?? null;
  const sortComparators = new Map<string, DataTableSortComparator>();
  // Order at mount, restored whenever sorting clears back to none.
  const initialOrder = rows().filter((r) => r.hasAttribute("data-id"));

  const setSortComparators = (
    comparators: Partial<Record<string, DataTableSortComparator>>,
  ): void => {
    for (const [key, compare] of Object.entries(comparators)) {
      if (compare) sortComparators.set(key, compare);
    }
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
    const compare = key ? sortComparators.get(key) : undefined;
    if (key && direction && compare && body) {
      const sortable = rows().filter((r) => r.hasAttribute("data-id"));
      const sign = direction === "descending" ? -1 : 1;
      sortable.sort((a, b) => compare(a, b) * sign);
      for (const row of sortable) body.append(row);
    } else if (!direction && body) {
      const present = new Set(rows());
      const restored = initialOrder.filter((r) => present.has(r));
      const restoredSet = new Set(restored);
      const extras = rows().filter((r) => r.hasAttribute("data-id") && !restoredSet.has(r));
      for (const row of [...restored, ...extras]) body.append(row);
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
    const th = (event.target as Element | null)?.closest<HTMLElement>("th[data-sort-key]");
    if (!th) return;
    const key = sortKeyOf(th);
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
    const row = target.closest<HTMLElement>("tr");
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
      syncSelectAll();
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
      syncSelectAll();
      emit<DataTableSelectionChangeDetail>(host, "datatableselectionchange", {
        selectedIds: selectedRows().map(rowId).filter(Boolean),
      });
    };
    selectAll.addEventListener("change", onSelectAll);
    listeners.push(() => selectAll.removeEventListener("change", onSelectAll));
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    if (destroyed) return;
    if (event.key === "Escape") clearSelection();
  };
  host.addEventListener("keydown", onKeyDown);
  listeners.push(() => host.removeEventListener("keydown", onKeyDown));

  // --- Row actions ---------------------------------------------------------
  const onActionClick = (event: MouseEvent): void => {
    const button = (event.target as Element | null)?.closest<HTMLElement>("[data-action]");
    if (!button) return;
    const row = button.closest<HTMLElement>("tr");
    const id = row ? rowId(row) : "";
    const action = button.dataset.action ?? "";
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

  // Load-more margin follows the --u scale like every other size.
  const loadMoreMargin = (): string => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;width:var(--u)";
    document.body.append(probe);
    const uPx = probe.getBoundingClientRect().width;
    probe.remove();
    return `${Math.round(uPx * 50)}px`;
  };

  let loadMoreObserver: IntersectionObserver | null = null;
  const watchLoadMore = (): void => {
    if (!scrollBox || !("IntersectionObserver" in window)) return;
    loadMoreObserver?.disconnect();
    loadMoreObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) emitLoadMore();
      },
      { root: scrollBox, rootMargin: loadMoreMargin() },
    );
    loadMoreObserver.observe(sentinel);
  };
  watchLoadMore();
  window.addEventListener("resize", watchLoadMore);
  listeners.push(() => window.removeEventListener("resize", watchLoadMore));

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

  // --- Truncation tooltip ---------------------------------------------------
  // One shared tooltip element (system .tooltip-content styles) shown on
  // hover over any cell whose content actually overflows its box.
  const tooltipEl = document.createElement("span");
  tooltipEl.className = "tooltip-content";
  tooltipEl.setAttribute("role", "tooltip");
  tooltipEl.style.display = "none";
  document.body.append(tooltipEl);
  let tooltipTimer: ReturnType<typeof setTimeout> | undefined;
  let tooltipTarget: HTMLElement | null = null;
  let pendingEl: HTMLElement | null = null;

  const hideTooltip = (): void => {
    if (tooltipTimer) {
      clearTimeout(tooltipTimer);
      tooltipTimer = undefined;
    }
    pendingEl = null;
    tooltipTarget = null;
    tooltipEl.style.display = "none";
  };

  // The cell is the stable identity; overflow may live on any box
  // between the cursor and the cell (a button clips its own text while
  // the cell around it does not overflow at all), so walk the chain.
  const truncatorOf = (target: EventTarget | null): { cell: HTMLElement; text: string } | null => {
    if (!(target instanceof Element)) return null;
    const cell = target.closest<HTMLElement>(".table-head, .table-cell");
    if (!cell) return null;
    if (cell.hasAttribute("data-check") || cell.hasAttribute("data-options")) return null;
    // Truncated exactly when the rendered content crosses the content
    // box: that is when the ellipsis appears, on either side, whatever
    // element between cursor and cell carries the text.
    const overflows = (el: HTMLElement): boolean => {
      const box = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const contentLeft = box.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
      const contentRight = box.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight);
      if (contentRight <= contentLeft) return false;
      const range = document.createRange();
      range.selectNodeContents(el);
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let last: Text | null = null;
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (node.textContent?.trim()) last = node as Text;
      }
      if (last) {
        const trailing = last.textContent?.match(/\s*$/)?.[0].length ?? 0;
        range.setEnd(last, last.textContent!.length - trailing);
      }
      const r = range.getBoundingClientRect();
      return r.left < contentLeft - 0.5 || r.right > contentRight + 0.5;
    };
    let el: Element | null = target;
    while (el) {
      if (el instanceof HTMLElement && overflows(el) && el.innerText.trim()) {
        return { cell, text: el.innerText.trim() };
      }
      if (el === cell) break;
      el = el.parentElement;
    }
    return null;
  };

  const showTooltip = (el: HTMLElement, text: string): void => {
    tooltipTarget = el;
    tooltipEl.textContent = text;
    tooltipEl.style.display = "block";
    tooltipEl.style.visibility = "hidden";
    const rect = el.getBoundingClientRect();
    const tipW = tooltipEl.offsetWidth;
    const tipH = tooltipEl.offsetHeight;
    const left = Math.min(Math.max(rect.left, 8), Math.max(8, window.innerWidth - tipW - 8));
    const top =
      rect.bottom + tipH + 8 <= window.innerHeight ? rect.bottom + 4 : Math.max(8, rect.top - tipH - 4);
    tooltipEl.style.left = `${left}px`;
    tooltipEl.style.top = `${top}px`;
    tooltipEl.style.visibility = "visible";
  };

  const onTipOver = (event: MouseEvent): void => {
    const hit = truncatorOf(event.target);
    const cell = hit?.cell ?? null;
    if (cell === pendingEl || cell === tooltipTarget) return;
    if (tooltipTimer) clearTimeout(tooltipTimer);
    tooltipTimer = undefined;
    if (tooltipTarget && tooltipTarget !== cell) hideTooltip();
    pendingEl = cell;
    if (!hit) return;
    const targetCell = hit.cell;
    tooltipTimer = setTimeout(() => {
      tooltipTimer = undefined;
      if (pendingEl === targetCell) showTooltip(targetCell, hit.text);
    }, 350);
  };

  const onTipOut = (event: MouseEvent): void => {
    const rel = event.relatedTarget;
    const stillInside = (el: HTMLElement | null): boolean =>
      Boolean(el && rel instanceof Node && el.contains(rel));
    if (!stillInside(pendingEl)) pendingEl = null;
    if (!stillInside(tooltipTarget)) hideTooltip();
  };

  host.addEventListener("mouseover", onTipOver);
  host.addEventListener("mouseout", onTipOut);
  scrollBox?.addEventListener("scroll", hideTooltip, { passive: true });
  window.addEventListener("scroll", hideTooltip, { capture: true, passive: true });
  listeners.push(() => host.removeEventListener("mouseover", onTipOver));
  listeners.push(() => host.removeEventListener("mouseout", onTipOut));
  if (scrollBox) listeners.push(() => scrollBox.removeEventListener("scroll", hideTooltip));
  listeners.push(() => window.removeEventListener("scroll", hideTooltip, { capture: true }));

  // --- Defined columns auto width --------------------------------------------
  // Without an assigned col width, the select and options columns shrink
  // to their widest cell content (checkbox / buttons) and grow again when
  // content changes. An explicit col width always wins.
  const definedCol = (selector: string): { index: number; col: HTMLElement } | null => {
    const th = head?.querySelector<HTMLTableCellElement>(selector);
    const col = th
      ? (host.querySelector("colgroup")?.children[th.cellIndex] as HTMLElement | undefined)
      : undefined;
    return th && col && !col.style.width ? { index: th.cellIndex, col } : null;
  };
  const autoCols = [definedCol("th[data-check]"), definedCol("th[data-options]")].flatMap((c) =>
    c ? [c] : [],
  );

  const syncAutoWidths = (): void => {
    if (!autoCols.length) return;
    const tableW = host.querySelector("table")?.getBoundingClientRect().width ?? 0;
    if (tableW <= 0) return;
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:absolute;visibility:hidden;display:flex;align-items:center;gap:var(--spacing-1);width:max-content";
    document.body.append(probe);
    for (const { index, col } of autoCols) {
      let needed = 0;
      const headerCell = head?.querySelector("tr")?.children[index];
      const cells = [
        ...(headerCell ? [headerCell as HTMLElement] : []),
        ...[...(body?.querySelectorAll("td") ?? [])].filter((td) => td.cellIndex === index),
      ];
      for (const cell of cells) {
        probe.replaceChildren(...[...cell.childNodes].map((n) => n.cloneNode(true)));
        const cs = getComputedStyle(cell);
        const w =
          probe.offsetWidth +
          parseFloat(cs.paddingLeft) +
          parseFloat(cs.paddingRight) +
          parseFloat(cs.borderLeftWidth) +
          parseFloat(cs.borderRightWidth);
        if (w > needed) needed = w;
      }
      // A percentage survives the fixed layout's leftover distribution; a
      // pixel width there would just grow back toward an equal share.
      if (needed > 0) col.style.width = `${(needed / tableW) * 100}%`;
    }
    probe.remove();
  };
  syncAutoWidths();
  if (autoCols.length) {
    const autoObserver = "ResizeObserver" in window ? new ResizeObserver(() => syncAutoWidths()) : null;
    autoObserver?.observe(host);
    const autoMutations = new MutationObserver(() => syncAutoWidths());
    if (body) autoMutations.observe(body, { childList: true, subtree: true });
    document.fonts?.ready.then(() => syncAutoWidths()).catch(() => {});
    listeners.push(() => {
      autoObserver?.disconnect();
      autoMutations.disconnect();
      for (const { col } of autoCols) col.style.width = "";
    });
  }

  // The checkbox is the source of truth for selection; data-selected is
  // styling this controller keeps in sync with it.
  for (const row of rows()) {
    const box = rowCheckbox(row);
    if (box) setRowSelected(row, box.checked);
  }
  syncSelectAll();

  return {
    setSort,
    setSortComparators,
    getSort,
    getSelectedIds(): string[] {
      return selectedRows().map(rowId).filter(Boolean);
    },
    setSelectedIds(ids: string[]): void {
      const wanted = new Set(ids);
      for (const row of rows()) setRowSelected(row, wanted.has(rowId(row)));
      syncSelectAll();
    },
    clearSelection,
    highlight,
    scrollToTop,
    destroy(): void {
      destroyed = true;
      hideTooltip();
      tooltipEl.remove();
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
