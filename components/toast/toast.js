(() => {
    const ICONS = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path></svg>',
        loading: '<span class="spinner spinner-sm"></span>',
    };

    let viewport;
    let viewportObserver;
    let counter = 0;
    const timers = new Map();

    const schedule = (id, duration) => {
        const previous = timers.get(id);
        if (previous && previous.handle) clearTimeout(previous.handle);
        if (!(duration > 0)) {
            timers.delete(id);
            return;
        }
        const state = { remaining: duration, startedAt: 0, handle: null, paused: 0 };
        timers.set(id, state);
        state.startedAt = Date.now();
        state.handle = setTimeout(() => close(id), duration);
    };

    const pauseTimer = (id) => {
        const state = timers.get(id);
        if (!state) return;
        if (state.paused === 0 && state.handle) {
            clearTimeout(state.handle);
            state.handle = null;
            state.remaining = Math.max(0, state.remaining - (Date.now() - state.startedAt));
        }
        state.paused += 1;
    };

    const resumeTimer = (id) => {
        const state = timers.get(id);
        if (!state || state.paused === 0) return;
        state.paused -= 1;
        if (state.paused === 0 && !state.handle) {
            if (state.remaining <= 0) close(id);
            else {
                state.startedAt = Date.now();
                state.handle = setTimeout(() => close(id), state.remaining);
            }
        }
    };

    const ensureViewport = () => {
        if (viewport) return viewport;
        viewport = document.querySelector(".toast-viewport");
        if (!viewport) {
            viewport = document.createElement("div");
            viewport.className = "toast-viewport";
            document.body.appendChild(viewport);
        }
        // A toast removed by hand (including while paused) still owns a timer
        // entry; clean it up instead of letting the Map grow forever.
        if (viewportObserver) viewportObserver.disconnect();
        viewportObserver = new MutationObserver((records) => {
            records.forEach((record) => {
                record.removedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains("toast") &&
                        !node.hasAttribute("data-leaving")) close(node);
                });
            });
        });
        viewportObserver.observe(viewport, { childList: true, subtree: true });
        return viewport;
    };

    const close = (id) => {
        const key = typeof id === "string" ? id : (id && id.id);
        const state = timers.get(key);
        if (state && state.handle) clearTimeout(state.handle);
        timers.delete(key);

        const el = typeof id === "string"
            ? document.getElementById(id)
            : id;
        if (!el || el.hasAttribute("data-leaving")) return;

        el.setAttribute("data-leaving", "");

        const remove = () => {
            clearTimeout(fallback);
            el.remove();
            if (viewport && !viewport.children.length) {
                viewport.remove();
                viewport = null;
            }
        };
        const fallback = setTimeout(remove, 300);
        el.addEventListener("animationend", remove, { once: true });
    };

    const add = (options = {}) => {
        const host = ensureViewport();
        const id = `toast-${++counter}`;
        const type = options.type || "default";
        const duration = options.duration ?? 5000;

        const el = document.createElement("div");
        el.className = "toast";
        el.id = id;
        el.setAttribute("data-type", type);
        el.setAttribute("role", type === "error" ? "alert" : "status");

        if (ICONS[type]) {
            const icon = document.createElement("span");
            icon.className = "toast-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.innerHTML = ICONS[type];
            el.appendChild(icon);
        }

        const content = document.createElement("div");
        content.className = "toast-content";

        if (options.title) {
            const title = document.createElement("p");
            title.className = "toast-title";
            title.textContent = options.title;
            content.appendChild(title);
        }
        if (options.description) {
            const description = document.createElement("p");
            description.className = "toast-description";
            description.textContent = options.description;
            content.appendChild(description);
        }
        el.appendChild(content);

        if (options.actionProps) {
            const actions = document.createElement("div");
            actions.className = "toast-actions";
            const button = document.createElement("button");
            button.className = "btn btn-sm btn-ghost";
            button.type = "button";
            button.textContent = options.actionProps.children || "Action";
            if (options.actionProps.onClick) {
                button.addEventListener("click", () => {
                    options.actionProps.onClick();
                    close(id);
                });
            }
            actions.appendChild(button);
            el.appendChild(actions);
        }

        const dismiss = document.createElement("button");
        dismiss.className = "btn btn-icon btn-sm btn-ghost";
        dismiss.type = "button";
        dismiss.setAttribute("aria-label", "Dismiss");
        dismiss.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
        dismiss.addEventListener("click", () => close(id));
        el.appendChild(dismiss);

        host.appendChild(el);

        el.addEventListener("pointerenter", () => pauseTimer(id));
        el.addEventListener("pointerleave", () => resumeTimer(id));
        el.addEventListener("focusin", () => pauseTimer(id));
        el.addEventListener("focusout", () => resumeTimer(id));

        schedule(id, duration);
        return id;
    };

    const promise = (promise, options = {}) => {
        if (!promise || typeof promise.then !== "function") {
            throw new TypeError("toast.promise() expects a promise");
        }
        const id = add({ ...options, type: "loading", duration: 0 });
        return promise.then(
            (value) => {
                elUpdate(id, { ...(options.success || {}), type: "success" });
                return value;
            },
            (error) => {
                elUpdate(id, { ...(options.error || {}), type: "error" });
                throw error;
            }
        );
    };

    const elUpdate = (id, options) => {
        const el = typeof id === "string" ? document.getElementById(id) : id;
        if (!el) return;
        el.setAttribute("data-type", options.type || "default");
        el.setAttribute("role", options.type === "error" ? "alert" : "status");
        const icon = el.querySelector(".toast-icon");
        if (icon && ICONS[options.type]) icon.innerHTML = ICONS[options.type];
        const title = el.querySelector(".toast-title");
        if (title && options.title) title.textContent = options.title;
        const description = el.querySelector(".toast-description");
        if (description && options.description) description.textContent = options.description;
        schedule(el.id, options.duration ?? 5000);
    };

    window.toast = { add, close, promise, update: elUpdate };
    window.Toast = window.toast;
})();
