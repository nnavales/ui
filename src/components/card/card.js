


(() => {
    "use strict";

    const escapeHtml = (value) =>
        String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        })[char]);

    function content(value) {
        if (value === null || value === undefined || value === "") return "";
        if (typeof value === "string") return value;
        if (value.html !== undefined) return value.html;
        return escapeHtml(value.text ?? value);
    }

    function render(el, options = {}) {
        if (!el) return null;
        el.className = "card" + (options.className ? " " + options.className : "");

        let html = "";
        if (options.title || options.description || options.action) {
            html += '<div class="card-header">';
            if (options.title) html += '<h3 class="card-title">' + escapeHtml(options.title) + "</h3>";
            if (options.description) html += '<p class="card-description">' + escapeHtml(options.description) + "</p>";
            if (options.action) html += '<div class="card-action">' + content(options.action) + "</div>";
            html += "</div>";
        }
        if (options.content) html += '<div class="card-content">' + content(options.content) + "</div>";
        if (options.footer) html += '<div class="card-footer">' + content(options.footer) + "</div>";

        el.innerHTML = html;
        return el;
    }

    function create(options = {}) {
        return render(document.createElement("div"), options);
    }

    function init(root = document) {
        const nodes = root.matches && root.matches("[data-card]") ? [root] : [];
        if (root.querySelectorAll) nodes.push(...root.querySelectorAll("[data-card]"));
        nodes.forEach((el) => {
            if (el.dataset.cardReady) return;
            el.dataset.cardReady = "true";
            const options = {};
            ["title", "description"].forEach((key) => {
                if (el.dataset[key]) options[key] = el.dataset[key];
            });
            const contentEl = el.querySelector("[data-card-content]");
            if (contentEl) options.content = { html: contentEl.innerHTML };
            const footerEl = el.querySelector("[data-card-footer]");
            if (footerEl) options.footer = { html: footerEl.innerHTML };
            render(el, options);
        });
        return nodes.length;
    }

    window.Card = { create, render, init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
