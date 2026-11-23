/* Component preview site: theme, search filter, shortcuts, mobile nav,
   active-link scroll, and markup copy feedback. No dependencies. */
(function () {
    "use strict";
    function ready(fn) {
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
        else fn();
    }
    function getStored(key) {
        try { return window.localStorage.getItem(key); } catch (e) { return null; }
    }
    function setStored(key, value) {
        try { window.localStorage.setItem(key, value); } catch (e) { /* file:// may throw */ }
    }

    ready(function () {
        var root = document.documentElement, body = document.body, THEME_KEY = "pv-theme";
        var searchInput = document.querySelector("[data-pv-search]");
        var emptyState = document.querySelector("[data-pv-empty]");
        var backdrop = document.querySelector("[data-pv-backdrop]");
        var navLinks = document.querySelectorAll("[data-pv-nav-link]");
        var groups = document.querySelectorAll("[data-pv-group]");
        var cards = document.querySelectorAll(".pv-card[data-pv-search-text]");
        var cardBlocks = document.querySelectorAll("[data-pv-group-block]");
        var menuButtons = document.querySelectorAll("[data-pv-menu]");

        /* Theme */
        var saved = getStored(THEME_KEY);
        if (saved === "light" || saved === "dark") root.dataset.theme = saved;
        function isLight() { return root.dataset.theme === "light"; }
        function syncThemeButtons() {
            var toLight = !isLight();
            var text = toLight ? "Light theme" : "Dark theme";
            var label = toLight ? "Switch to light theme" : "Switch to dark theme";
            document.querySelectorAll("[data-pv-theme]").forEach(function (btn) {
                btn.textContent = text; btn.setAttribute("aria-label", label);
            });
        }
        function refreshChart() {
            try {
                var chart = window.Chart;
                if (chart && typeof chart.refreshTokens === "function") chart.refreshTokens();
            } catch (e) { /* chart is optional */ }
        }
        syncThemeButtons();
        document.querySelectorAll("[data-pv-theme]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var next = isLight() ? "dark" : "light";
                root.dataset.theme = next;
                setStored(THEME_KEY, next);
                syncThemeButtons();
                refreshChart();
            });
        });

        /* Search filter */
        function matches(text, tokens) {
            var lower = (text || "").toLowerCase();
            return tokens.every(function (token) {
                var escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                return new RegExp("(^|[^a-z0-9])" + escaped + "($|[^a-z0-9])").test(lower);
            });
        }
        function applyFilter(value) {
            var tokens = (value || "").toLowerCase().trim().split(" ").filter(Boolean);
            var results = 0;
            navLinks.forEach(function (link) {
                var show = matches(link.getAttribute("data-pv-search-text"), tokens);
                link.hidden = !show; if (show) results++;
            });
            groups.forEach(function (group) {
                var links = group.querySelectorAll("[data-pv-nav-link]"), any = false;
                links.forEach(function (link) { if (!link.hidden) any = true; });
                if (links.length) group.hidden = !any;
            });
            cards.forEach(function (card) {
                var show = matches(card.getAttribute("data-pv-search-text"), tokens);
                card.hidden = !show; if (show) results++;
            });
            cardBlocks.forEach(function (block) {
                var blockCards = block.querySelectorAll(".pv-card"), any = false;
                blockCards.forEach(function (card) { if (!card.hidden) any = true; });
                if (blockCards.length) block.hidden = !any;
            });
            if (emptyState) emptyState.hidden = results !== 0;
        }
        if (searchInput) searchInput.addEventListener("input", function () { applyFilter(searchInput.value); });

        /* Mobile navigation */
        function setNavOpen(open) {
            body.classList.toggle("pv-nav-open", open);
            menuButtons.forEach(function (btn) {
                btn.setAttribute("aria-expanded", open ? "true" : "false");
            });
        }
        function closeNav() {
            if (body.classList.contains("pv-nav-open")) setNavOpen(false);
        }
        menuButtons.forEach(function (btn) {
            if (!btn.hasAttribute("aria-expanded")) btn.setAttribute("aria-expanded", "false");
            btn.addEventListener("click", function () { setNavOpen(!body.classList.contains("pv-nav-open")); });
        });
        if (backdrop) backdrop.addEventListener("click", closeNav);
        navLinks.forEach(function (link) { link.addEventListener("click", closeNav); });

        /* Shortcuts */
        function isTyping(target) {
            if (!target) return false;
            var tag = target.tagName;
            return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable === true;
        }
        function focusSearch() {
            if (!searchInput) return;
            searchInput.focus();
            try { searchInput.select(); } catch (e) { /* ignore */ }
        }
        document.addEventListener("keydown", function (event) {
            var key = event.key;
            if ((event.ctrlKey || event.metaKey) && (key === "k" || key === "K")) {
                if (searchInput) { event.preventDefault(); focusSearch(); }
                return;
            }
            if (key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target)) {
                if (searchInput) { event.preventDefault(); focusSearch(); }
                return;
            }
            if (key === "Escape") {
                if (searchInput && document.activeElement === searchInput) {
                    searchInput.value = "";
                    applyFilter("");
                    searchInput.blur();
                }
                closeNav();
            }
        });

        /* Active link */
        try {
            var active = document.querySelector('.pv-nav-link[aria-current="page"]');
            if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
        } catch (e) { /* non-critical */ }

        /* Copy markup */
        function getStatus(details) {
            var status = details.querySelector("[data-pv-copy-status]");
            if (status) return status;
            status = document.createElement("span");
            status.setAttribute("data-pv-copy-status", "");
            status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
            status.className = "pv-visually-hidden";
            status.style.cssText = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;" +
                "overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;";
            details.appendChild(status);
            return status;
        }
        function copyText(text) {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                return navigator.clipboard.writeText(text);
            }
            return new Promise(function (resolve, reject) {
                var area = document.createElement("textarea");
                area.value = text; area.setAttribute("readonly", "");
                area.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
                document.body.appendChild(area);
                area.select();
                var ok = false;
                try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
                document.body.removeChild(area);
                if (ok) resolve(); else reject();
            });
        }
        document.addEventListener("click", function (event) {
            var target = event.target;
            if (!target || !target.closest) return;
            var btn = target.closest("[data-pv-copy]");
            if (!btn) return;
            var details = btn.closest("details");
            var code = details && details.querySelector("pre code");
            if (!code) return;
            var original = btn.textContent, status = details ? getStatus(details) : null;
            function restore() {
                btn.textContent = original;
                if (status) status.textContent = "";
            }
            function feedback(message) {
                btn.textContent = message;
                if (status) status.textContent = message;
                setTimeout(restore, 1600);
            }
            try {
                copyText(code.textContent || "").then(function () {
                    feedback("Copied");
                }).catch(function () {
                    feedback("Copy failed");
                });
            } catch (e) {
                feedback("Copy failed");
            }
        });
    });
})();
