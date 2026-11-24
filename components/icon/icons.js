/* Curated Lucide glyphs used by the library. No runtime dependency, no fetch. */
(() => {
    const svg = (body) =>
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ` +
        `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

    const Icons = {
        checkCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path>'),
        infoCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path>'),
        alertTriangle: svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path>'),
        xCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path>'),
        x: svg('<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>'),
        chevronLeft: svg('<path d="m15 18-6-6 6-6"></path>'),
        chevronRight: svg('<path d="m9 18 6-6-6-6"></path>'),
        expand: svg('<path d="M8 3H5a2 2 0 0 0-2 2v3"></path><path d="M16 3h3a2 2 0 0 1 2 2v3"></path><path d="M21 16v3a2 2 0 0 1-2 2h-3"></path><path d="M3 16v3a2 2 0 0 0 2 2h3"></path>'),
        copy: svg('<rect x="8" y="8" width="14" height="14" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>'),
    };

    const hydrate = (root = document) => {
        const hosts = root.matches?.("[data-icon]") ? [root] : [];
        hosts.push(...root.querySelectorAll("[data-icon]"));
        hosts.forEach((host) => {
            const icon = Icons[host.dataset.icon];
            if (icon && !host.firstElementChild) host.innerHTML = icon;
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => hydrate(), { once: true });
    } else {
        hydrate();
    }

    window.Icons = Icons;
    window.Icons.hydrate = hydrate;
})();
