"use strict";
(() => {
    "use strict";
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];
    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        };
        return entities[char];
    });
    function content(value) {
        if (value === null || value === undefined || value === "")
            return "";
        if (typeof value === "string")
            return escapeHtml(value);
        // trustedHtml is inserted verbatim and must never receive user input.
        if (value.trustedHtml !== undefined)
            return value.trustedHtml;
        return escapeHtml(value.text ?? value);
    }
    function render(el, options = {}) {
        if (!el)
            return null;
        el.className = "card";
        if (options.className) {
            options.className.split(/\s+/).filter(Boolean).forEach((name) => el.classList.add(name));
        }
        let html = "";
        if (options.title || options.description || options.action) {
            html += '<div class="card-header">';
            if (options.title)
                html += '<h3 class="card-title">' + escapeHtml(options.title) + "</h3>";
            if (options.description)
                html += '<p class="card-description">' + escapeHtml(options.description) + "</p>";
            if (options.action)
                html += '<div class="card-action">' + content(options.action) + "</div>";
            html += "</div>";
        }
        if (options.content)
            html += '<div class="card-content">' + content(options.content) + "</div>";
        if (options.footer)
            html += '<div class="card-footer">' + content(options.footer) + "</div>";
        el.innerHTML = html;
        return el;
    }
    function create(options = {}) {
        return render(document.createElement("div"), options);
    }
    function init(root = document) {
        const nodes = findAll(root, "[data-card]");
        nodes.forEach((node) => {
            const el = node;
            if (el.dataset.cardReady)
                return;
            el.dataset.cardReady = "true";
            const options = {};
            ["title", "description"].forEach((key) => {
                const value = el.dataset[key];
                if (value)
                    options[key] = value;
            });
            const contentEl = el.querySelector("[data-card-content]");
            if (contentEl)
                options.content = { trustedHtml: contentEl.innerHTML };
            const footerEl = el.querySelector("[data-card-footer]");
            if (footerEl)
                options.footer = { trustedHtml: footerEl.innerHTML };
            render(el, options);
        });
        return nodes.length;
    }
    window.Card = { create, render, init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
