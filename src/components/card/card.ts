(() => {
    "use strict";

    type TrustedContent = {
        trustedHtml?: string;
        text?: unknown;
    };

    type ContentValue = string | TrustedContent | null | undefined;

    type CardOptions = {
        className?: string;
        title?: string;
        description?: string;
        action?: ContentValue;
        content?: ContentValue;
        footer?: ContentValue;
    };

    type CardElement = HTMLElement & {
        dataset: DOMStringMap & { cardReady?: string };
    };

    type CardInitRoot = ParentNode & { matches?: (selector: string) => boolean };

    type CardAPI = {
        create(options?: CardOptions): HTMLElement | null;
        render(el: HTMLElement | null, options?: CardOptions): HTMLElement | null;
        init(root?: CardInitRoot): number;
    };

    const findAll = (root: CardInitRoot, selector: string): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const escapeHtml = (value: unknown): string =>
        String(value).replace(/[&<>"']/g, (char: string): string => {
            const entities: Record<string, string> = {
                "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
            };
            return entities[char];
        });

    function content(value: ContentValue): string {
        if (value === null || value === undefined || value === "") return "";
        if (typeof value === "string") return escapeHtml(value);
        // trustedHtml is inserted verbatim and must never receive user input.
        if (value.trustedHtml !== undefined) return value.trustedHtml;
        return escapeHtml(value.text ?? value);
    }

    function render(el: HTMLElement | null, options: CardOptions = {}): HTMLElement | null {
        if (!el) return null;
        el.className = "card";
        if (options.className) {
            options.className.split(/\s+/).filter(Boolean).forEach((name) => el.classList.add(name));
        }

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

    function create(options: CardOptions = {}): HTMLElement | null {
        return render(document.createElement("div"), options);
    }

    function init(root: CardInitRoot = document): number {
        const nodes = findAll(root, "[data-card]");
        nodes.forEach((node) => {
            const el = node as CardElement;
            if (el.dataset.cardReady) return;
            el.dataset.cardReady = "true";
            const options: CardOptions = {};
            (["title", "description"] as const).forEach((key) => {
                const value = el.dataset[key];
                if (value) options[key] = value;
            });
            const contentEl = el.querySelector("[data-card-content]");
            if (contentEl) options.content = { trustedHtml: contentEl.innerHTML };
            const footerEl = el.querySelector("[data-card-footer]");
            if (footerEl) options.footer = { trustedHtml: footerEl.innerHTML };
            render(el, options);
        });
        return nodes.length;
    }

    (window as unknown as Window & { Card: CardAPI }).Card = { create, render, init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
