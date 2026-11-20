(() => {
    "use strict";

    const NS = "http://www.w3.org/2000/svg";
    const DEFAULTS = {
        width: 200,
        height: 40,
        padding: 4,
        color: null,
        label: "Trend sparkline",
        decorative: true,
    };

    const toNumber = (value) => {
        const n = Number(value && typeof value === "object" ? value.value : value);
        return Number.isFinite(n) ? n : null;
    };

    const normalizePoints = (points) => {
        if (!Array.isArray(points)) return [];
        return points.map(toNumber).filter((value) => value !== null);
    };

    const numAttr = (raw, fallback) => {
        if (raw === undefined || raw === null || raw === "") return fallback;
        const n = Number(raw);
        return Number.isFinite(n) ? n : fallback;
    };

    const readData = (el) => {
        const d = el.dataset || {};
        let points = [];
        if (d.points) {
            try {
                points = JSON.parse(d.points);
            } catch (error) {
                points = [];
            }
        }
        return {
            points,
            color: d.color || null,
            width: numAttr(d.width, DEFAULTS.width),
            height: numAttr(d.height, DEFAULTS.height),
            padding: numAttr(d.padding, DEFAULTS.padding),
            label: d.label || DEFAULTS.label,
            decorative: d.decorative !== "false",
        };
    };

    const round = (n) => Math.round(n * 100) / 100;

    const buildPath = (values, width, height, padding) => {
        const min = values.reduce((a, b) => Math.min(a, b), Infinity);
        const max = values.reduce((a, b) => Math.max(a, b), -Infinity);
        const range = max - min || 1;
        const innerW = width - 2 * padding;
        const innerH = height - 2 * padding;
        const getX = (i) => padding + (i / (values.length - 1)) * innerW;
        const getY = (v) => height - padding - ((v - min) / range) * innerH;

        return values
            .map((value, i) => `${i === 0 ? "M" : "L"}${round(getX(i))} ${round(getY(value))}`)
            .join(" ");
    };

    const render = (target, points, options = {}) => {
        if (!target) return null;

        const cfg = Object.assign({}, DEFAULTS, readData(target), options);
        const values = normalizePoints(
            points === undefined || points === null ? cfg.points : points
        );

        Array.from(target.children)
            .filter((child) => child.classList && child.classList.contains("sparkline"))
            .forEach((child) => child.remove());

        if (values.length < 2) return null;

        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "sparkline");
        svg.setAttribute("viewBox", `0 0 ${cfg.width} ${cfg.height}`);
        svg.setAttribute("preserveAspectRatio", "none");
        svg.setAttribute("aria-hidden", cfg.decorative ? "true" : "false");
        if (!cfg.decorative) {
            svg.setAttribute("role", "img");
            svg.setAttribute("aria-label", cfg.label);
        }
        if (cfg.color) svg.style.color = cfg.color;

        const path = document.createElementNS(NS, "path");
        path.setAttribute("class", "sparkline-path");
        path.setAttribute("d", buildPath(values, cfg.width, cfg.height, cfg.padding));
        path.setAttribute("pathLength", "1");
        svg.appendChild(path);
        target.appendChild(svg);
        return svg;
    };

    const create = (points, options = {}) => {
        const host = document.createElement("span");
        host.className = "sparkline-host";
        render(host, points, options);
        return host;
    };

    const refresh = (root = document) => {
        const nodes = [];
        if (root.matches && root.matches("[data-sparkline]")) nodes.push(root);
        if (root.querySelectorAll) {
            nodes.push.apply(nodes, Array.from(root.querySelectorAll("[data-sparkline]")));
        }
        nodes.forEach((el) => render(el));
        return nodes.length;
    };

    window.Sparkline = { render, create, refresh };

    const autoInit = () => refresh(document);
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", autoInit);
    } else {
        autoInit();
    }
})();
