/* Runtime behavior tests. Loaded by harness.html under headless Chromium.
   No framework: plain DOM assertions against real component scripts. */
(() => {
    "use strict";

    const results = [];
    let current = "harness";

    const check = (name, condition, detail) => {
        results.push({ name, pass: Boolean(condition), detail: condition ? "" : (detail || "assertion failed") });
    };
    const eq = (name, actual, expected) =>
        check(name, actual === expected, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);

    const key = (el, value, shift = false) => el.dispatchEvent(new KeyboardEvent("keydown", {
        key: value, shiftKey: shift, bubbles: true, cancelable: true,
    }));
    const outside = () => document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 2, clientY: 2 }));
    const pointer = (el, type, x = 10, y = 10) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1 }));

    const markup = `
<section id="t-button-group">
  <div class="btn-group">
    <button class="btn btn-secondary" type="button" aria-pressed="true">A</button>
    <button class="btn btn-secondary" type="button" aria-pressed="false">B</button>
  </div>
</section>
<section id="t-accordion">
  <div class="accordion">
    <div class="accordion-item"><button class="accordion-trigger" type="button">One</button><div class="accordion-content">A</div></div>
    <div class="accordion-item"><button class="accordion-trigger" type="button">Two</button><div class="accordion-content">B</div></div>
  </div>
</section>
<section id="t-collapsible">
  <div class="collapsible"><button class="collapsible-trigger" type="button">Toggle</button><div class="collapsible-content">X</div></div>
</section>
<section id="t-tabs">
  <div class="tabs">
    <div class="tabs-list">
      <button class="tabs-trigger" type="button" data-value="a" data-active>A</button>
      <button class="tabs-trigger" type="button" data-value="b">B</button>
    </div>
    <div class="tabs-content" data-value="a" data-active>Panel A</div>
    <div class="tabs-content" data-value="b">Panel B</div>
  </div>
</section>
<section id="t-dropdown">
  <div class="dropdown-menu">
    <button class="btn btn-secondary dropdown-menu-trigger" type="button">Open</button>
    <div class="dropdown-menu-content">
      <div class="dropdown-menu-item" data-value="profile">Profile</div>
      <div class="dropdown-menu-item" data-value="billing">Billing</div>
    </div>
  </div>
</section>
<section id="t-ddsub">
  <div class="dropdown-menu">
    <button class="dropdown-menu-trigger" type="button">Open</button>
    <div class="dropdown-menu-content">
      <div class="dropdown-menu-sub">
        <button class="dropdown-menu-sub-trigger" type="button">More</button>
        <div class="dropdown-menu-sub-content">
          <div class="dropdown-menu-item" data-value="subitem">Sub item</div>
        </div>
      </div>
    </div>
  </div>
</section>
<section id="t-context">
  <div class="context-menu">
    <span class="context-menu-trigger" tabindex="0">Right click</span>
    <div class="context-menu-content">
      <div class="context-menu-item" data-value="cut">Cut</div>
      <div class="context-menu-item" data-value="copy">Copy</div>
    </div>
  </div>
</section>
<section id="t-select">
  <div class="select">
    <button class="select-trigger" type="button"><span class="select-value">Placeholder</span></button>
    <div class="select-content"><div class="select-group">
      <div class="select-item" data-selected>Alpha</div>
      <div class="select-item">Beta</div>
    </div></div>
  </div>
</section>
<section id="t-combobox">
  <div class="combobox">
    <input class="input combobox-input" type="text" aria-label="Framework" />
    <div class="combobox-content"><div class="combobox-list">
      <div class="combobox-empty">No items found.</div>
      <div class="combobox-item" data-value="next">Next.js</div>
      <div class="combobox-item" data-value="svelte">SvelteKit</div>
    </div></div>
  </div>
</section>
<section id="t-command">
  <div class="command">
    <div class="command-search"><input class="input command-input" type="text" aria-label="Search" /></div>
    <div class="command-list">
      <div class="command-empty">No results.</div>
      <div class="command-group"><div class="command-item" data-value="alpha">Alpha</div><div class="command-item" data-value="zeta">Zeta</div></div>
    </div>
  </div>
</section>
<section id="t-modal">
  <button class="btn" type="button" data-modal-open="test-dialog">Open modal</button>
  <div class="dialog" id="test-dialog" data-modal role="dialog" aria-modal="true" aria-label="Test dialog">
    <button type="button" data-modal-close>Close</button>
    <input type="text" aria-label="Name" />
  </div>
  <div class="dialog" id="test-dialog-no-trigger" data-modal role="dialog" aria-modal="true" aria-label="No trigger"><button type="button" data-modal-close>Close</button></div>
</section>
<section id="t-slider"><div class="slider" data-min="0" data-max="100" data-values="30" data-label="Volume"></div></section>
<section id="t-resizable">
  <div class="resizable-group" style="width:300px;height:100px;display:flex">
    <div class="resizable-panel" data-size="50" style="background:var(--surface-2)"></div>
    <div class="resizable-handle"></div>
    <div class="resizable-panel" data-size="50" style="background:var(--bg)"></div>
  </div>
</section>
<section id="t-metric">
  <div class="metric-card" data-clickable><span class="metric-card-title">Revenue</span></div>
</section>
<section id="t-card"><div id="card-target"></div></section>
<section id="t-progress"><div class="progress-wrapper"><progress class="progress" max="200" value="0"></progress><span class="progress-value"></span></div></section>
<section id="t-popover">
  <div class="popover">
    <button class="btn popover-trigger" type="button">Open</button>
    <div class="popover-content" role="dialog" aria-label="Popover">Content</div>
  </div>
</section>
<section id="t-tooltip">
  <span class="tooltip">
    <button class="btn" type="button" aria-describedby="ttip">Hover</button>
    <span class="tooltip-content" id="ttip" role="tooltip">Tip</span>
  </span>
</section>
<section id="t-carousel">
  <div class="carousel" data-carousel data-spacing="0" style="width:300px">
    <div class="carousel-viewport" data-carousel-viewport style="width:300px;overflow:hidden">
      <div class="carousel-content" data-carousel-content style="display:flex">
        <div class="carousel-item" data-carousel-item style="width:300px;flex:0 0 300px">1</div>
        <div class="carousel-item" data-carousel-item style="width:300px;flex:0 0 300px">2</div>
        <div class="carousel-item" data-carousel-item style="width:300px;flex:0 0 300px">3</div>
      </div>
    </div>
    <button class="carousel-prev" data-carousel-prev type="button"></button>
    <button class="carousel-next" data-carousel-next type="button"></button>
  </div>
</section>
<section id="t-calendar"><div data-calendar data-value="2026-11-19"></div></section>
<section id="t-datepicker">
  <div class="popover" data-date-picker data-value="2026-11-19">
    <button class="popover-trigger" type="button" data-picker-trigger>Date</button>
    <div class="popover-content" data-picker-content><div data-picker-calendar></div></div>
  </div>
</section>
<section id="t-foundation">
  <div class="page page-sm" id="page-sm"></div>
  <div id="light-scope" data-theme="light"><span class="type-caption">Light</span></div>
  <div class="container" id="container-width" style="--container-width: 640px"></div>
  <div class="stack" id="stack-test"><span>A</span><span>B</span></div>
  <div class="sr-only" id="sr-only-test">Hidden</div>
</section>
<section id="t-menubar">
  <div class="menubar">
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">File</button>
      <div class="menubar-content">
        <div class="menubar-item" data-value="open">Open</div>
        <div class="menubar-checkbox-item" data-value="check">Check</div>
      </div>
    </div>
    <div class="menubar-menu">
      <button class="menubar-trigger" type="button">Edit</button>
      <div class="menubar-content"><div class="menubar-item" data-value="copy">Copy</div></div>
    </div>
  </div>
</section>
<section id="t-navmenu">
  <nav class="navigation-menu">
    <div class="navigation-menu-item">
      <button class="navigation-menu-trigger" type="button">Products</button>
      <div class="navigation-menu-content"><a href="#products">Overview</a></div>
    </div>
    <span class="navigation-menu-indicator"></span>
  </nav>
</section>
`;

    const sandbox = document.getElementById("sandbox");
    sandbox.innerHTML = markup;

    const run = async () => {
        // ButtonGroup
        current = "button-group";
        let changes = 0;
        const bg = document.querySelector("#t-button-group .btn-group");
        const bgButtons = bg.querySelectorAll(".btn");
        bg.addEventListener("buttongroupchange", () => { changes += 1; });
        bgButtons[1].click();
        eq("button-group: second pressed", bgButtons[1].getAttribute("aria-pressed"), "true");
        eq("button-group: first released", bgButtons[0].getAttribute("aria-pressed"), "false");
        check("button-group: event fired", changes === 1, `got ${changes}`);

        // Accordion
        current = "accordion";
        let accChanges = 0;
        const acc = document.querySelector("#t-accordion .accordion");
        const accItems = acc.querySelectorAll(".accordion-item");
        const accTriggers = acc.querySelectorAll(".accordion-trigger");
        acc.addEventListener("accordionchange", () => { accChanges += 1; });
        accTriggers[1].click();
        check("accordion: opens second", accItems[1].hasAttribute("data-open"));
        eq("accordion: aria-expanded", accTriggers[1].getAttribute("aria-expanded"), "true");
        check("accordion: closes first (single mode)", !accItems[0].hasAttribute("data-open"));
        check("accordion: event fired", accChanges === 1, `got ${accChanges}`);

        // Collapsible
        current = "collapsible";
        const col = document.querySelector("#t-collapsible .collapsible");
        const colTrigger = col.querySelector(".collapsible-trigger");
        colTrigger.click();
        check("collapsible: opens", col.hasAttribute("data-open"));
        eq("collapsible: aria-expanded", colTrigger.getAttribute("aria-expanded"), "true");

        // Tabs
        current = "tabs";
        const tabs = document.querySelector("#t-tabs .tabs");
        const tTriggers = tabs.querySelectorAll(".tabs-trigger");
        const tPanels = tabs.querySelectorAll(".tabs-content");
        tTriggers[1].click();
        check("tabs: second panel active", tPanels[1].hasAttribute("data-active"));
        eq("tabs: aria-selected", tTriggers[1].getAttribute("aria-selected"), "true");
        eq("tabs: roving tabindex", tTriggers[0].tabIndex, -1);
        key(tabs.querySelector(".tabs-list"), "ArrowRight");
        check("tabs: arrow wraps to first", tPanels[0].hasAttribute("data-active"));

        // Dropdown
        current = "dropdown-menu";
        const dd = document.querySelector("#t-dropdown .dropdown-menu");
        const ddTrigger = dd.querySelector(".dropdown-menu-trigger");
        ddTrigger.click();
        check("dropdown: opens", dd.hasAttribute("data-open"));
        eq("dropdown: aria-expanded", ddTrigger.getAttribute("aria-expanded"), "true");
        outside();
        check("dropdown: outside click closes", !dd.hasAttribute("data-open"));
        eq("dropdown: focus restored after outside click", document.activeElement, ddTrigger);
        ddTrigger.click();
        key(document, "Escape");
        check("dropdown: escape closes", !dd.hasAttribute("data-open"));
        let ddValue = null;
        dd.addEventListener("dropdownaction", (e) => { ddValue = e.detail.value; });
        ddTrigger.click();
        dd.querySelector('[data-value="billing"]').click();
        eq("dropdown: action value", ddValue, "billing");
        ddValue = null;
        ddTrigger.click();
        key(document, "ArrowDown");
        key(document, "Enter");
        eq("dropdown: Enter activates highlighted item", ddValue, "billing");

        // Submenu keyboard activation
        current = "dropdown submenu";
        const subMenu = document.querySelector("#t-ddsub .dropdown-menu");
        const subTrigger = subMenu.querySelector(".dropdown-menu-sub-trigger");
        const sub = subMenu.querySelector(".dropdown-menu-sub");
        subMenu.querySelector(".dropdown-menu-trigger").click();
        key(subMenu.querySelector(".dropdown-menu-content"), "ArrowDown");
        key(subMenu.querySelector(".dropdown-menu-content"), "Enter");
        check("dropdown: Enter opens highlighted submenu", sub.hasAttribute("data-open"));
        eq("dropdown: sub-trigger aria-expanded", subTrigger.getAttribute("aria-expanded"), "true");
        outside();

        // Context menu
        current = "context-menu";
        const ctx = document.querySelector("#t-context .context-menu");
        const ctxTrigger = ctx.querySelector(".context-menu-trigger");
        ctxTrigger.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }));
        check("context: opens on contextmenu", ctx.hasAttribute("data-open"));
        outside();
        check("context: outside click closes", !ctx.hasAttribute("data-open"));

        // Select
        current = "select";
        const sel = document.querySelector("#t-select .select");
        const selTrigger = sel.querySelector(".select-trigger");
        const selValue = sel.querySelector(".select-value");
        const selItems = sel.querySelectorAll(".select-item");
        selTrigger.click();
        check("select: opens", sel.hasAttribute("data-open"));
        let selEvent = null;
        sel.addEventListener("selectchange", (e) => { selEvent = e.detail.value; });
        selItems[1].click();
        eq("select: value label", selValue.textContent, "Beta");
        eq("select: event value", selEvent, "Beta");
        check("select: closes after select", !sel.hasAttribute("data-open"));
        selValue.textContent = "Choose";
        selItems.forEach((item) => item.removeAttribute("data-selected"));
        selTrigger.click();
        key(sel, "ArrowDown");
        key(sel, "Enter");
        eq("select: Enter activates highlighted option", selValue.textContent, "Beta");

        // Combobox
        current = "combobox";
        const cb = document.querySelector("#t-combobox .combobox");
        const cbInput = cb.querySelector(".combobox-input");
        cbInput.focus();
        check("combobox: opens on focus", cb.hasAttribute("data-open"));
        cbInput.value = "svelte";
        cbInput.dispatchEvent(new Event("input", { bubbles: true }));
        const cbItems = cb.querySelectorAll(".combobox-item");
        check("combobox: filters items", cbItems[0].hidden && !cbItems[1].hidden);
        key(cbInput, "ArrowDown");
        key(cbInput, "Enter");
        check("combobox: selects highlighted", cbItems[1].hasAttribute("data-selected"));

        // Command
        current = "command";
        const cmd = document.querySelector("#t-command .command");
        const cmdInput = cmd.querySelector(".command-input");
        cmdInput.value = "zeta";
        cmdInput.dispatchEvent(new Event("input", { bubbles: true }));
        const cmdItems = cmd.querySelectorAll(".command-item");
        check("command: filters items", cmdItems[0].hidden && !cmdItems[1].hidden);
        let cmdValue = null;
        cmd.addEventListener("commandaction", (e) => { cmdValue = e.detail.value; });
        key(cmdInput, "ArrowDown");
        key(cmdInput, "Enter");
        eq("command: action value", cmdValue, "zeta");

        // Modal
        current = "modal";
        const modalHost = document.getElementById("test-dialog");
        const modalTrigger = document.querySelector('[data-modal-open="test-dialog"]');
        modalTrigger.click();
        check("modal: opens", modalHost.hasAttribute("data-open"));
        eq("modal: trigger aria-expanded", modalTrigger.getAttribute("aria-expanded"), "true");
        const first = modalHost.querySelector("[data-modal-close]");
        const last = modalHost.querySelector("input");
        eq("modal: autofocus first", document.activeElement, first);
        last.focus();
        key(document, "Tab");
        eq("modal: Tab wraps to first", document.activeElement, first);
        key(document, "Tab", true);
        eq("modal: Shift+Tab wraps to last", document.activeElement, last);
        key(document, "Escape");
        check("modal: escape closes", !modalHost.hasAttribute("data-open"));
        eq("modal: focus restored", document.activeElement, modalTrigger);
        let openedWithoutTrigger = true;
        const noTrigger = document.getElementById("test-dialog-no-trigger");
        try { window.Modal.open(noTrigger); } catch (_) { openedWithoutTrigger = false; }
        check("modal: open() without trigger does not throw", openedWithoutTrigger);
        if (openedWithoutTrigger) window.Modal.close(noTrigger);

        // Toast
        current = "toast";
        const toastId = window.toast.add({ title: "Hi" });
        const toastEl = document.getElementById(toastId);
        check("toast: created with status role", toastEl && toastEl.getAttribute("role") === "status");
        window.toast.close(toastId);
        check("toast: close marks leaving", toastEl.hasAttribute("data-leaving"));

        // Slider
        current = "slider";
        const slider = document.querySelector("#t-slider .slider");
        slider.setValues([40, 70]);
        const thumbs = slider.querySelectorAll(".slider-thumb");
        eq("slider: aria-valuenow", thumbs[0].getAttribute("aria-valuenow"), "40");
        let sliderValues = null;
        slider.addEventListener("sliderchange", (e) => { sliderValues = e.detail.values; });
        key(thumbs[0], "ArrowRight");
        check("slider: keyboard changes value", sliderValues && sliderValues[0] > 40, JSON.stringify(sliderValues));

        // Progress
        current = "progress";
        const progress = document.querySelector("#t-progress .progress-wrapper");
        progress.setValue(40);
        eq("progress: percentage output", document.querySelector("#t-progress .progress-value").textContent, "20%");

        // Popover
        current = "popover";
        const pop = document.querySelector("#t-popover .popover");
        const popTrigger = pop.querySelector(".popover-trigger");
        popTrigger.click();
        check("popover: opens", pop.hasAttribute("data-open"));
        eq("popover: aria-expanded", popTrigger.getAttribute("aria-expanded"), "true");
        key(document, "Escape");
        check("popover: escape closes", !pop.hasAttribute("data-open"));

        // Tooltip
        current = "tooltip";
        const tip = document.querySelector("#t-tooltip .tooltip");
        const tipTrigger = tip.querySelector("button");
        tipTrigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        check("tooltip: opens on focusin", tip.hasAttribute("data-open"));
        tipTrigger.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        check("tooltip: closes on focusout", !tip.hasAttribute("data-open"));

        // Carousel
        current = "carousel";
        const carousel = document.querySelector("#t-carousel .carousel");
        let carIndex = null;
        carousel.addEventListener("carouselchange", (e) => { carIndex = e.detail.index; });
        carousel.querySelector("[data-carousel-next]").click();
        eq("carousel: next advances index", carIndex, 1);

        // Calendar
        current = "calendar";
        const calHost = document.querySelector("#t-calendar [data-calendar]");
        const cal = calHost.querySelector(".calendar");
        check("calendar: mounted", !!cal);
        let calValue = null;
        calHost.addEventListener("calendarchange", (e) => { calValue = e.detail.value; });
        const day = cal.querySelector('.calendar-day:not([disabled])');
        if (day) day.click();
        check("calendar: day click emits value", typeof calValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(calValue), String(calValue));
        const firstDay = cal.querySelector('.calendar-day:not([disabled])');
        const nextDay = firstDay.nextElementSibling;
        if (nextDay) {
            firstDay.focus();
            key(firstDay, "ArrowRight");
            eq("calendar: ArrowRight moves focus", document.activeElement, nextDay);
        }

        // ARIA wiring added during the audit
        current = "aria-wiring";
        check("accordion: trigger controls content", !!accTriggers[0].getAttribute("aria-controls"));
        check("accordion: closed content inert", accItems[0].querySelector(".accordion-content").inert === true ||
            accItems[0].querySelector(".accordion-content").hasAttribute("aria-hidden"));
        check("tabs: tab controls panel", !!tTriggers[0].getAttribute("aria-controls"));
        check("tabs: panel labelled by tab", !!tPanels[0].getAttribute("aria-labelledby"));
        check("dropdown: content is a menu", dd.querySelector(".dropdown-menu-content").getAttribute("role") === "menu");
        check("dropdown: items are menuitems", dd.querySelector(".dropdown-menu-item").getAttribute("role") === "menuitem");
        ctxTrigger.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }));
        eq("context: trigger reports expanded", ctxTrigger.getAttribute("aria-expanded"), "true");
        outside();
        eq("context: trigger reports collapsed", ctxTrigger.getAttribute("aria-expanded"), "false");
        ctxTrigger.focus();
        key(ctxTrigger, "Enter");
        check("context: Enter opens menu", ctx.hasAttribute("data-open"));
        key(document, "Escape");
        check("context: Escape closes menu", !ctx.hasAttribute("data-open"));
        check("select: options are aria-selected", selItems[0].hasAttribute("aria-selected"));
        const selListbox = document.getElementById(selTrigger.getAttribute("aria-controls"));
        check("select: aria-controls resolves to listbox", selListbox && selListbox.getAttribute("role") === "listbox");
        check("combobox: input controls listbox", !!cbInput.getAttribute("aria-controls"));
        cbInput.focus();
        key(cbInput, "ArrowDown");
        check("combobox: active descendant set", !!cbInput.getAttribute("aria-activedescendant"));
        check("command: active descendant set", !!cmdInput.getAttribute("aria-activedescendant"));

        // Slider naming and Home/End
        current = "slider aria/keys";
        check("slider: thumb has accessible name", !!thumbs[0].getAttribute("aria-label"));
        const beforeHome = Number(thumbs[0].getAttribute("aria-valuenow"));
        key(thumbs[0], "End");
        check("slider: End moves to upper bound", Number(thumbs[0].getAttribute("aria-valuenow")) > beforeHome);

        // Resizable keyboard
        current = "resizable";
        const resizeGroup = document.querySelector("#t-resizable .resizable-group");
        const handle = resizeGroup.querySelector(".resizable-handle");
        eq("resizable: handle is separator", handle.getAttribute("role"), "separator");
        const resizeBefore = Number(handle.getAttribute("aria-valuenow"));
        key(handle, "ArrowRight");
        check("resizable: arrow changes size", Number(handle.getAttribute("aria-valuenow")) > resizeBefore);

        // Clickable metric card keyboard
        current = "metric-card";
        const metric = document.querySelector("#t-metric .metric-card");
        eq("metric-card: clickable role", metric.getAttribute("role"), "button");
        let metricEvents = 0;
        metric.addEventListener("metriccardactivate", () => { metricEvents += 1; });
        key(metric, "Enter");
        eq("metric-card: Enter activates", metricEvents, 1);

        // Card string escaping (XSS regression)
        current = "card";
        const cardTarget = document.getElementById("card-target");
        window.Card.render(cardTarget, { content: '<img src=x onerror="window.__xss=1">' });
        check("card: plain strings are escaped", !cardTarget.querySelector("img") && !window.__xss);

        // Calendar no longer misuses aria-selected on buttons
        current = "calendar aria";
        check("calendar: day uses aria-pressed", cal.querySelector(".calendar-day").hasAttribute("aria-pressed"));
        check("calendar: no role=grid without rows", cal.getAttribute("role") !== "grid");

        // Toast role correction on update
        current = "toast update";
        const updateId = window.toast.add({ title: "Working" });
        window.toast.update(updateId, { type: "error", title: "Failed" });
        eq("toast: error role is alert", document.getElementById(updateId).getAttribute("role"), "alert");
        window.toast.close(updateId);

        // Modal root-as-target init
        current = "modal init";
        const standalone = document.createElement("div");
        standalone.setAttribute("data-modal", "");
        standalone.setAttribute("role", "dialog");
        sandbox.appendChild(standalone);
        window.Modal.init(standalone);
        check("modal: init accepts the root itself", standalone.dataset.modalReady === "true" && standalone.hidden);

        // Date picker (load-order + formatting)
        current = "date-picker";
        const pickerHost = document.querySelector("#t-datepicker [data-date-picker]");
        check("date-picker: initialized", !!pickerHost._datePicker);
        if (pickerHost._datePicker) {
            const initial = window.DatePicker.getValue(pickerHost);
            eq("date-picker: initial value", initial.value, "November 19th, 2026");
            eq("date-picker: format helper", window.DatePicker.format(new Date(2026, 0, 2), "yyyy-MM-dd", "en"), "2026-01-02");
            window.DatePicker.setValue(pickerHost, "2026-12-24");
            check("date-picker: setValue updates", window.DatePicker.getValue(pickerHost).value.includes("December 24"));
        }

        // Chart tooltip escaping
        current = "chart";
        const escaped = window.Chart.ui.tooltipRow("red", '<img src=x onerror="window.__xss=1">', "value");
        check("chart: tooltip label escaped", !escaped.includes("<img") && escaped.includes("&lt;img"));
        check("chart: tooltip header escaped", window.Chart.ui.tooltipRows([], '<b>header</b>').includes("&lt;b&gt;"));
        check("chart: tooltip value escaped", window.Chart.ui.tooltipRow("red", "label", '<b>value</b>').includes("&lt;b&gt;"));

        // Toast promise resolution and rejection
        current = "toast promise";
        const resolvedValue = await window.toast.promise(Promise.resolve("ok"), { title: "Loading", success: { title: "Done" } });
        eq("toast.promise: resolves with original value", resolvedValue, "ok");
        const successToast = Array.from(document.querySelectorAll(".toast[data-type='success']")).pop();
        check("toast.promise: success type", !!successToast);
        if (successToast) window.toast.close(successToast.id);
        await window.toast.promise(Promise.reject(new Error("nope")), { error: { title: "Failed" } })
            .catch(() => {});
        const errorToast = Array.from(document.querySelectorAll(".toast[data-type='error']")).pop();
        check("toast.promise: rejected type is error", !!errorToast);
        if (errorToast) {
            eq("toast.promise: error role is alert", errorToast.getAttribute("role"), "alert");
            window.toast.close(errorToast.id);
        }

        // Carousel pointercancel must not commit a swipe
        current = "carousel pointercancel";
        const carContent = carousel.querySelector("[data-carousel-content]");
        const indexBeforeCancel = carousel._carousel.getIndex();
        pointer(carContent, "pointerdown", 200, 20);
        pointer(carContent, "pointermove", 100, 20);
        pointer(carContent, "pointercancel", 100, 20);
        eq("carousel: pointercancel keeps index", carousel._carousel.getIndex(), indexBeforeCancel);

        // Foundation: tokens, themes, page configuration and layout primitives
        current = "foundation/tokens";
        const rootCss = getComputedStyle(document.documentElement);
        eq("tokens: default dark background", rootCss.getPropertyValue("--bg").trim(), "#212527");
        eq("tokens: semantic foreground", rootCss.getPropertyValue("--foreground").trim(), "#d3d9da");
        check("tokens: font families exposed",
            rootCss.getPropertyValue("--font-sans").includes("Inter") &&
            rootCss.getPropertyValue("--font-mono").includes("Ioskeley Mono"));
        check("tokens: focus ring and destructive exposed",
            !!rootCss.getPropertyValue("--focus-ring").trim() &&
            !!rootCss.getPropertyValue("--destructive").trim());
        const lightCss = getComputedStyle(document.getElementById("light-scope"));
        eq("theme: scoped light background", lightCss.getPropertyValue("--bg").trim(), "#eef1f2");
        eq("theme: scoped light destructive", lightCss.getPropertyValue("--destructive").trim(), "#b3272e");

        current = "foundation/layout";
        const pageSm = document.getElementById("page-sm");
        eq("page: sm preset max width", getComputedStyle(pageSm).maxWidth, "640px");
        pageSm.style.setProperty("--page-width", "320px");
        eq("page: token override", getComputedStyle(pageSm).maxWidth, "320px");
        const containerWidth = document.getElementById("container-width");
        eq("container: width token is independent", getComputedStyle(containerWidth).maxWidth, "640px");
        eq("stack: single gap", getComputedStyle(document.getElementById("stack-test")).gap, "8px");
        eq("utility: sr-only position", getComputedStyle(document.getElementById("sr-only-test")).position, "absolute");

        current = "theme propagation";
        const dialogEl = document.querySelector("#t-modal .dialog");
        const dialogBefore = getComputedStyle(dialogEl).backgroundColor;
        document.documentElement.setAttribute("data-theme", "light");
        check("theme: open component repaints on theme change",
            getComputedStyle(dialogEl).backgroundColor !== dialogBefore);
        document.documentElement.removeAttribute("data-theme");

        // Accessibility contracts added during the a11y pass
        current = "a11y contracts";
        check("select: trigger has combobox role",
            document.querySelector("#t-select .select-trigger").getAttribute("role") === "combobox");
        const popTriggerLinked = document.querySelector("#t-popover .popover-trigger");
        check("popover: trigger is linked to content",
            !!popTriggerLinked.getAttribute("aria-controls") &&
            !!document.getElementById(popTriggerLinked.getAttribute("aria-controls")));
        eq("modal: trigger advertises dialog",
            document.querySelector("#t-modal [data-modal-open]").getAttribute("aria-haspopup"), "dialog");
        check("tabs: tablist has an accessible name",
            !!tabs.querySelector(".tabs-list").getAttribute("aria-label"));
        check("resizable: handle has an accessible name", !!handle.getAttribute("aria-label"));
        const persistentToast = window.toast.add({ title: "Persistent", duration: 0 });
        check("toast: duration 0 is persistent", !!document.getElementById(persistentToast));
        window.toast.close(persistentToast);

        current = "integration";
        const modalHostIntegration = document.querySelector("#t-modal #test-dialog");
        let closeCount = 0;
        modalHostIntegration.addEventListener("modalclose", () => { closeCount += 1; });
        window.Modal.init();
        window.Modal.open(modalHostIntegration);
        window.Modal.close(modalHostIntegration);
        eq("integration: repeated init keeps one close event", closeCount, 1);

        const nestedDialog = document.createElement("div");
        nestedDialog.className = "dialog";
        nestedDialog.id = "integration-dialog";
        nestedDialog.setAttribute("data-modal", "");
        nestedDialog.setAttribute("role", "dialog");
        nestedDialog.setAttribute("aria-modal", "true");
        nestedDialog.setAttribute("aria-label", "Integration dialog");
        const nestedDropdown = document.createElement("div");
        nestedDropdown.className = "dropdown-menu";
        nestedDropdown.innerHTML =
            '<button class="dropdown-menu-trigger" type="button">Open</button>' +
            '<div class="dropdown-menu-content"><div class="dropdown-menu-item" data-value="x">X</div></div>';
        nestedDialog.appendChild(nestedDropdown);
        sandbox.appendChild(nestedDialog);
        window.Modal.init(nestedDialog);
        window.DropdownMenu.init(nestedDropdown);
        window.Modal.open(nestedDialog);
        nestedDropdown.querySelector(".dropdown-menu-trigger").click();
        key(document, "Escape");
        check("integration: inner layer owns first Escape",
            !nestedDropdown.hasAttribute("data-open") && nestedDialog.hasAttribute("data-open"));
        key(document, "Escape");
        check("integration: second Escape closes dialog", !nestedDialog.hasAttribute("data-open"));
        window.Modal.close(nestedDialog);

        current = "menubar/navmenu";
        const mb = document.querySelector("#t-menubar .menubar");
        const mbTriggers = mb.querySelectorAll(".menubar-trigger");
        const mbCheckbox = mb.querySelector(".menubar-checkbox-item");
        eq("menubar: triggers are menuitems", mbTriggers[0].getAttribute("role"), "menuitem");
        eq("menubar: roving tabindex", mbTriggers[1].tabIndex, -1);
        mbTriggers[0].focus();
        key(mbTriggers[0], "ArrowRight");
        eq("menubar: closed arrows move between triggers", document.activeElement, mbTriggers[1]);
        key(mbTriggers[1], "Home");
        eq("menubar: Home focuses first trigger", document.activeElement, mbTriggers[0]);
        mbTriggers[0].click();
        let mbAction = null;
        mb.addEventListener("menubaraction", (e) => { mbAction = e.detail; });
        mbCheckbox.click();
        check("menubar: checkbox item emits action with checked state",
            mbAction && mbAction.value === "check" && typeof mbAction.checked === "boolean");

        const navTrigger = document.querySelector("#t-navmenu .navigation-menu-trigger");
        eq("navigation-menu: trigger advertises menu", navTrigger.getAttribute("aria-haspopup"), "menu");

        current = "lifecycle regressions";
        const detachHost = document.createElement("div");
        detachHost.className = "dialog";
        detachHost.id = "detach-dialog";
        detachHost.setAttribute("data-modal", "");
        detachHost.setAttribute("role", "dialog");
        detachHost.setAttribute("aria-label", "Detach dialog");
        sandbox.appendChild(detachHost);
        window.Modal.init(detachHost);
        window.Modal.open(detachHost);
        detachHost.remove();
        key(document, "Escape");
        check("lifecycle: removing an open modal releases the scroll lock",
            !document.body.classList.contains("modal-open"));

        const tabsHost = document.createElement("div");
        tabsHost.className = "tabs";
        tabsHost.innerHTML =
            '<div class="tabs-list"><button class="tabs-trigger" type="button" data-value="a">A</button></div>' +
            '<div class="tabs-content" data-value="a">Panel A</div>';
        sandbox.appendChild(tabsHost);
        let initChanges = 0;
        tabsHost.addEventListener("tabschange", () => { initChanges += 1; });
        window.Tabs.init(tabsHost);
        eq("lifecycle: init does not emit a change event", initChanges, 0);

        const scrollHost = document.createElement("div");
        scrollHost.className = "scroll-area";
        scrollHost.innerHTML = "<div>one</div><div>two</div>";
        sandbox.appendChild(scrollHost);
        window.ScrollArea.init(scrollHost);
        scrollHost._scrollArea.destroy();
        window.ScrollArea.init(scrollHost);
        eq("lifecycle: scroll area re-init creates exactly one viewport",
            scrollHost.querySelectorAll(".scroll-area-viewport").length, 1);

        const disabledSlider = document.createElement("div");
        disabledSlider.className = "slider";
        disabledSlider.dataset.min = "0";
        disabledSlider.dataset.max = "100";
        disabledSlider.dataset.values = "20";
        disabledSlider.dataset.disabled = "";
        sandbox.appendChild(disabledSlider);
        window.Slider.init(disabledSlider);
        disabledSlider.setValues([80]);
        eq("lifecycle: disabled slider ignores setValues",
            disabledSlider.querySelector(".slider-thumb").getAttribute("aria-valuenow"), "20");

        current = "lifecycle/chart";
        const chartHost = document.createElement("div");
        chartHost.style.width = "200px";
        chartHost.style.height = "100px";
        sandbox.appendChild(chartHost);
        window.Chart.render(chartHost, {
            grid: {}, xAxis: { type: "category", data: ["a"] },
            yAxis: { type: "value" }, series: [{ type: "bar", data: [1] }],
        });
        check("lifecycle: chart rendered", !!chartHost._chart);
        chartHost.remove();
        await new Promise((resolve) => setTimeout(resolve, 1100));
        check("lifecycle: detached chart disposed after grace period", !chartHost._chart);

        const movedChart = document.createElement("div");
        movedChart.style.width = "200px";
        movedChart.style.height = "100px";
        sandbox.appendChild(movedChart);
        window.Chart.render(movedChart, {
            grid: {}, xAxis: { type: "category", data: ["a"] },
            yAxis: { type: "value" }, series: [{ type: "bar", data: [1] }],
        });
        movedChart.remove();
        await new Promise((resolve) => setTimeout(resolve, 50));
        sandbox.appendChild(movedChart);
        await new Promise((resolve) => setTimeout(resolve, 1100));
        check("lifecycle: briefly moved chart survives reattachment", !!movedChart._chart);

        current = "lifecycle/radio action";
        const radioMenu = document.createElement("div");
        radioMenu.className = "dropdown-menu";
        radioMenu.innerHTML =
            '<button class="dropdown-menu-trigger" type="button">Open</button>' +
            '<div class="dropdown-menu-content"><div class="dropdown-menu-radio-item" data-value="r">R</div></div>';
        sandbox.appendChild(radioMenu);
        window.DropdownMenu.init(radioMenu);
        let radioDetail = null;
        radioMenu.addEventListener("dropdownaction", (e) => { radioDetail = e.detail; });
        radioMenu.querySelector(".dropdown-menu-trigger").click();
        radioMenu.querySelector(".dropdown-menu-radio-item").click();
        check("lifecycle: radio item emits checked state",
            radioDetail && radioDetail.value === "r" && radioDetail.checked === true);

        // ---- Release-finalization regressions (previously manual-only) ----
        const tick = () => Promise.resolve();
        const countAdds = (targets, type, fn) => {
            const original = EventTarget.prototype.addEventListener;
            let count = 0;
            EventTarget.prototype.addEventListener = function (eventType, ...rest) {
                if (eventType === type && targets.indexOf(this) !== -1) count += 1;
                return original.call(this, eventType, ...rest);
            };
            try { fn(); } finally { EventTarget.prototype.addEventListener = original; }
            return count;
        };
        const countTimers = (fn) => {
            const originalSet = window.setTimeout;
            const originalClear = window.clearTimeout;
            let sets = 0;
            let clears = 0;
            window.setTimeout = function (...args) { sets += 1; return originalSet.apply(window, args); };
            window.clearTimeout = function (...args) { clears += 1; return originalClear.apply(window, args); };
            try { fn(); } finally {
                window.setTimeout = originalSet;
                window.clearTimeout = originalClear;
            }
            return { sets, clears };
        };

        current = "lifecycle/menu observer cleanup";
        const menuCases = [
            {
                label: "menubar", api: "Menubar", cls: "menubar", item: ".menubar-item",
                html: '<div class="menubar-menu"><button class="menubar-trigger" type="button">File</button>' +
                    '<div class="menubar-content"><div class="menubar-item" data-value="x">X</div></div></div>',
            },
            {
                label: "dropdown-menu", api: "DropdownMenu", cls: "dropdown-menu", item: ".dropdown-menu-item",
                html: '<button class="dropdown-menu-trigger" type="button">Open</button>' +
                    '<div class="dropdown-menu-content"><div class="dropdown-menu-item" data-value="x">X</div></div>',
            },
            {
                label: "context-menu", api: "ContextMenu", cls: "context-menu", item: ".context-menu-item",
                html: '<span class="context-menu-trigger" tabindex="0">Open</span>' +
                    '<div class="context-menu-content"><div class="context-menu-item" data-value="x">X</div></div>',
            },
        ];
        const makeMenu = (cfg) => {
            const host = document.createElement("div");
            host.className = cfg.cls;
            host.innerHTML = cfg.html;
            sandbox.appendChild(host);
            window[cfg.api].init(host);
            return host;
        };
        for (const cfg of menuCases) {
            const host = makeMenu(cfg);
            const item = host.querySelector(cfg.item);
            item.setAttribute("data-disabled", "");
            await tick();
            check(`lifecycle: ${cfg.label} observer active before destroy`,
                item.getAttribute("aria-disabled") === "true");
            item.removeAttribute("data-disabled");
            item.removeAttribute("aria-disabled");
            await tick();
            window[cfg.api].destroy(host);
            host.remove();
            item.setAttribute("data-disabled", "");
            await tick();
            check(`lifecycle: ${cfg.label} observer disconnected after destroy`,
                !item.hasAttribute("aria-disabled"));
            let menuThrew = false;
            try { window[cfg.api].destroy(host); } catch (_) { menuThrew = true; }
            check(`lifecycle: ${cfg.label} second destroy safe`, !menuThrew);
        }

        current = "lifecycle/toast timer cleanup";
        let persistentId;
        const persistentTimers = countTimers(() => {
            persistentId = window.toast.add({ title: "Persistent", duration: 0 });
        });
        check("lifecycle: toast duration 0 schedules no timer",
            persistentTimers.sets === 0, `setTimeout calls ${persistentTimers.sets}`);
        check("lifecycle: toast duration 0 stays in DOM", !!document.getElementById(persistentId));

        let pausableId;
        const addTimers = countTimers(() => {
            pausableId = window.toast.add({ title: "Pausable", duration: 5000 });
        });
        eq("lifecycle: toast with duration arms one timer", addTimers.sets, 1);
        const pausableEl = document.getElementById(pausableId);
        const pauseTimers = countTimers(() =>
            pausableEl.dispatchEvent(new PointerEvent("pointerenter", { bubbles: true })));
        eq("lifecycle: toast pause clears the timer", pauseTimers.clears, 1);
        const resumeTimers = countTimers(() =>
            pausableEl.dispatchEvent(new PointerEvent("pointerleave", { bubbles: true })));
        eq("lifecycle: toast resume re-arms the timer", resumeTimers.sets, 1);

        let manualToastId;
        countTimers(() => {
            manualToastId = window.toast.add({ title: "Manually removed" });
        });
        document.getElementById(manualToastId).remove();
        await tick();
        let toastThrew = false;
        try { window.toast.close(manualToastId); } catch (_) { toastThrew = true; }
        check("lifecycle: close by id after manual toast removal does not throw", !toastThrew);
        window.toast.close(persistentId);
        window.toast.close(pausableId);

        current = "lifecycle/textarea drag cleanup";
        const makeTextarea = () => {
            const wrapper = document.createElement("div");
            wrapper.className = "textarea-wrapper";
            wrapper.style.width = "200px";
            wrapper.style.height = "100px";
            wrapper.innerHTML = '<textarea class="textarea" style="width:100%;height:80px;min-height:80px"></textarea>';
            sandbox.appendChild(wrapper);
            window.Textarea.init(wrapper);
            return wrapper;
        };
        const startResize = (wrapper) => {
            const rect = wrapper.getBoundingClientRect();
            return pointer(wrapper, "pointerdown", rect.right - 2, rect.bottom - 2);
        };

        const removedWrapper = makeTextarea();
        const originalAdd = document.addEventListener;
        const originalRemove = document.removeEventListener;
        let moveAdds = 0;
        let moveRemoves = 0;
        document.addEventListener = function (type, ...rest) {
            if (type === "pointermove") moveAdds += 1;
            return originalAdd.call(this, type, ...rest);
        };
        document.removeEventListener = function (type, ...rest) {
            if (type === "pointermove") moveRemoves += 1;
            return originalRemove.call(this, type, ...rest);
        };
        try {
            startResize(removedWrapper);
            eq("lifecycle: resize drag locks userSelect", document.body.style.userSelect, "none");
            eq("lifecycle: resize drag adds document pointermove listener", moveAdds, 1);
            removedWrapper.remove();
            await tick();
            eq("lifecycle: removing dragged host clears userSelect", document.body.style.userSelect, "");
            eq("lifecycle: removing dragged host removes pointermove listener", moveRemoves, 1);
        } finally {
            document.addEventListener = originalAdd;
            document.removeEventListener = originalRemove;
        }

        const destroyedWrapper = makeTextarea();
        startResize(destroyedWrapper);
        let textareaThrew = false;
        try {
            window.Textarea.destroy(destroyedWrapper);
            window.Textarea.destroy(destroyedWrapper);
        } catch (_) { textareaThrew = true; }
        check("lifecycle: Textarea destroy twice does not throw", !textareaThrew);
        eq("lifecycle: Textarea destroy clears userSelect", document.body.style.userSelect, "");
        destroyedWrapper.remove();

        current = "lifecycle/repeated init";
        const bgHost = document.createElement("div");
        bgHost.className = "btn-group";
        bgHost.innerHTML = '<button class="btn" type="button" aria-pressed="true">A</button>' +
            '<button class="btn" type="button" aria-pressed="false">B</button>';
        sandbox.appendChild(bgHost);
        const bgBtns = Array.from(bgHost.querySelectorAll(".btn"));
        eq("reinit: ButtonGroup adds one click listener per button",
            countAdds(bgBtns, "click", () => {
                window.ButtonGroup.init(bgHost);
                window.ButtonGroup.init(bgHost);
            }), 2);

        const accHost = document.createElement("div");
        accHost.className = "accordion";
        accHost.innerHTML = '<div class="accordion-item"><button class="accordion-trigger" type="button">One</button>' +
            '<div class="accordion-content">A</div></div>' +
            '<div class="accordion-item"><button class="accordion-trigger" type="button">Two</button>' +
            '<div class="accordion-content">B</div></div>';
        sandbox.appendChild(accHost);
        let reinitAccChanges = 0;
        accHost.addEventListener("accordionchange", () => { reinitAccChanges += 1; });
        window.Accordion.init(accHost);
        window.Accordion.init(accHost);
        accHost.querySelector(".accordion-trigger").click();
        eq("reinit: Accordion fires one change event", reinitAccChanges, 1);

        const tabsReHost = document.createElement("div");
        tabsReHost.className = "tabs";
        tabsReHost.innerHTML = '<div class="tabs-list">' +
            '<button class="tabs-trigger" type="button" data-value="a" data-active>A</button>' +
            '<button class="tabs-trigger" type="button" data-value="b">B</button></div>' +
            '<div class="tabs-content" data-value="a" data-active>Panel A</div>' +
            '<div class="tabs-content" data-value="b">Panel B</div>';
        sandbox.appendChild(tabsReHost);
        let reinitTabChanges = 0;
        tabsReHost.addEventListener("tabschange", () => { reinitTabChanges += 1; });
        window.Tabs.init(tabsReHost);
        window.Tabs.init(tabsReHost);
        tabsReHost.querySelectorAll(".tabs-trigger")[1].click();
        eq("reinit: Tabs fires one change event", reinitTabChanges, 1);

        const modalReHost = document.createElement("div");
        modalReHost.innerHTML = '<button class="btn" type="button" data-modal-open="reinit-dialog">Open</button>' +
            '<div class="dialog" id="reinit-dialog" data-modal role="dialog" aria-label="Reinit dialog">' +
            '<button type="button" data-modal-close>Close</button></div>';
        sandbox.appendChild(modalReHost);
        const modalReTrigger = modalReHost.querySelector("[data-modal-open]");
        const modalReDialog = modalReHost.querySelector("[data-modal]");
        eq("reinit: Modal adds one open listener",
            countAdds([modalReTrigger], "click", () => {
                window.Modal.init(modalReHost);
                window.Modal.init(modalReHost);
            }), 1);
        let reinitModalCloses = 0;
        modalReDialog.addEventListener("modalclose", () => { reinitModalCloses += 1; });
        const overlaysBefore = document.querySelectorAll(".modal-overlay").length;
        modalReTrigger.click();
        eq("reinit: Modal open adds one overlay",
            document.querySelectorAll(".modal-overlay").length - overlaysBefore, 1);
        window.Modal.close(modalReDialog);
        eq("reinit: Modal close fires one event", reinitModalCloses, 1);

        const scrollReHost = document.createElement("div");
        scrollReHost.className = "scroll-area";
        scrollReHost.innerHTML = "<div>content</div>";
        sandbox.appendChild(scrollReHost);
        window.ScrollArea.init(scrollReHost);
        window.ScrollArea.init(scrollReHost);
        eq("reinit: ScrollArea has one viewport", scrollReHost.querySelectorAll(".scroll-area-viewport").length, 1);
        eq("reinit: ScrollArea has one bar", scrollReHost.querySelectorAll(".scroll-area-bar").length, 1);
        if (scrollReHost._scrollArea) scrollReHost._scrollArea.destroy();
        scrollReHost.remove();

        current = "lifecycle/repeated destroy";
        for (const cfg of menuCases) {
            const first = makeMenu(cfg);
            const second = makeMenu(cfg);
            window[cfg.api].destroy(first);
            let menuMultiThrew = false;
            try { window[cfg.api].destroy(first); } catch (_) { menuMultiThrew = true; }
            check(`re-destroy: ${cfg.label} double destroy does not throw`, !menuMultiThrew);
            const otherItem = second.querySelector(cfg.item);
            otherItem.setAttribute("data-disabled", "");
            await tick();
            check(`re-destroy: ${cfg.label} other instance still reacts`,
                otherItem.getAttribute("aria-disabled") === "true");
            window[cfg.api].destroy(second);
            first.remove();
            second.remove();
        }

        const makeModal = (id) => {
            const wrap = document.createElement("div");
            wrap.innerHTML = '<button class="btn" type="button" data-modal-open="' + id + '">Open</button>' +
                '<div class="dialog" id="' + id + '" data-modal role="dialog" aria-label="' + id + '">' +
                '<button type="button" data-modal-close>Close</button></div>';
            sandbox.appendChild(wrap);
            window.Modal.init(wrap);
            return { host: document.getElementById(id), trigger: wrap.querySelector("[data-modal-open]") };
        };
        const modalFirst = makeModal("re-destroy-modal-a");
        const modalSecond = makeModal("re-destroy-modal-b");
        let modalMultiThrew = false;
        try {
            window.Modal.destroy(modalFirst.host);
            window.Modal.destroy(modalFirst.host);
        } catch (_) { modalMultiThrew = true; }
        check("re-destroy: Modal double destroy does not throw", !modalMultiThrew);
        modalSecond.trigger.click();
        check("re-destroy: Modal other instance still opens", modalSecond.host.hasAttribute("data-open"));
        window.Modal.destroy(modalSecond.host);

        const makeScroll = () => {
            const area = document.createElement("div");
            area.className = "scroll-area";
            area.innerHTML = "<div>content</div>";
            sandbox.appendChild(area);
            window.ScrollArea.init(area);
            return area;
        };
        const scrollFirst = makeScroll();
        const scrollSecond = makeScroll();
        const scrollFirstApi = scrollFirst._scrollArea;
        let scrollMultiThrew = false;
        try {
            scrollFirstApi.destroy();
            scrollFirstApi.destroy();
        } catch (_) { scrollMultiThrew = true; }
        check("re-destroy: ScrollArea double destroy does not throw", !scrollMultiThrew);
        check("re-destroy: ScrollArea other instance keeps one viewport",
            scrollSecond.querySelectorAll(".scroll-area-viewport").length === 1);
        if (scrollSecond._scrollArea) scrollSecond._scrollArea.destroy();
        scrollFirst.remove();
        scrollSecond.remove();

        const taFirst = makeTextarea();
        const taSecond = makeTextarea();
        window.Textarea.destroy(taFirst);
        startResize(taSecond);
        check("re-destroy: Textarea other instance still starts a drag",
            document.body.style.userSelect === "none");
        window.Textarea.destroy(taSecond);
        taFirst.remove();
        taSecond.remove();

        // AmbientBackground (código exacto del hero provisto)
        current = "ambient-background";
        const AB = window.AmbientBackground;
        eq("ambient-background: u_swirl exacto", AB.uniforms.u_swirl, 0.24);
        eq("ambient-background: u_rotation exacto", AB.uniforms.u_rotation, -0.0555555559694767);
        check("ambient-background: u_offset exacto",
            AB.uniforms.u_offset[0] === 0 && AB.uniforms.u_offset[1] === 0.65);
        eq("ambient-background: SPEED exacto", AB.loops.SPEED, 0.35);
        eq("ambient-background: R exacto", AB.loops.R, 0.6);
        check("ambient-background: GLSL literal con u_loop4",
            AB.shader.fragment.includes('uniform vec2 u_loop1, u_loop2, u_loop3, u_loop4;'));

        const ambientHost = document.createElement("section");
        ambientHost.setAttribute("data-ambient-background", "");
        ambientHost.style.minHeight = "120px";
        ambientHost.innerHTML =
          '<div class="layer" id="shader"><canvas id="shaderCanvas" aria-hidden="true"></canvas></div>' +
          '<div class="layer" id="grid"><canvas id="gridCanvas" aria-hidden="true"></canvas></div>' +
          '<div class="content"><h1>Hero</h1></div>';
        sandbox.appendChild(ambientHost);
        eq("ambient-background: init mounts host", AB.init(ambientHost), 1);
        check("ambient-background: both layers created", ambientHost.querySelectorAll(".layer").length === 2);
        check("ambient-background: shader canvas created",
            Boolean(ambientHost.querySelector("#shaderCanvas")));
        check("ambient-background: grid canvas created",
            Boolean(ambientHost.querySelector("#gridCanvas")));
        eq("ambient-background: content preserved",
            ambientHost.querySelector(".content h1").textContent, "Hero");
        const ambientReady = await ambientHost._ambientBackground.ready;
        eq("ambient-background: ready resolves to a boolean", typeof ambientReady, "boolean");
        AB.destroy(ambientHost);
        check("ambient-background: destroy clears state", !ambientHost._ambientBackground);
        ambientHost.remove();

        const createdAmbient = AB.create();
        check("ambient-background: create returns a handle",
            createdAmbient.element.classList.contains("hero") &&
            createdAmbient.element.querySelectorAll(".layer").length === 2);
        eq("ambient-background: create uses exact default content",
            createdAmbient.element.querySelector(".content h1").textContent, "Tu contenido aquí");
        createdAmbient.destroy();

        const fsHost = document.createElement("div");
        fsHost.id = "t-ambient-fs";
        fsHost.setAttribute("data-ambient-background", "");
        sandbox.appendChild(fsHost);
        AB.init(fsHost);
        const fsTrigger = document.createElement("button");
        fsTrigger.type = "button";
        fsTrigger.dataset.ambientFullscreen = fsHost.id;
        sandbox.appendChild(fsTrigger);
        AB.init(fsTrigger);
        fsTrigger.click();
        check("ambient-background: trigger expands to fullscreen",
            fsHost.classList.contains("hero--fullscreen") && Boolean(fsHost.querySelector(".hero-exit")));
        eq("ambient-background: fullscreen trigger is pressed", fsTrigger.getAttribute("aria-pressed"), "true");
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        check("ambient-background: Escape exits fullscreen",
            !fsHost.classList.contains("hero--fullscreen") && !fsHost.querySelector(".hero-exit"));
        eq("ambient-background: trigger released after exit", fsTrigger.getAttribute("aria-pressed"), "false");
        AB.destroy(fsHost);
        fsHost.remove();
        fsTrigger.remove();

        const failed = results.filter((r) => !r.pass);
        const payload = { total: results.length, passed: results.length - failed.length, failed: failed.length, results };
        document.getElementById("results").textContent = "RESULTS_JSON:" + JSON.stringify(payload);
    };

    const reportFailure = (error) => {
        document.getElementById("results").textContent =
            "RESULTS_JSON:" + JSON.stringify({
                total: results.length + 1,
                passed: results.length,
                failed: 1,
                results: [...results, { name: "harness: unexpected exception", pass: false, detail: String(error && error.stack || error) }],
            });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => run().catch(reportFailure));
    } else {
        run().catch(reportFailure);
    }
})();
