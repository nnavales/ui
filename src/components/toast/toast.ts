(() => {
    type ToastTarget = string | Element;

    type ActionProps = {
        children?: string;
        onClick?: () => void;
    };

    type ToastOptions = {
        type?: string;
        duration?: number | null;
        title?: string;
        description?: string;
        actionProps?: ActionProps;
    };

    type PromiseToastOptions = ToastOptions & {
        success?: ToastOptions;
        error?: ToastOptions;
    };

    type TimerState = {
        remaining: number;
        startedAt: number;
        handle: ReturnType<typeof setTimeout> | null;
        paused: number;
    };

    type ToastAPI = {
        add: (options?: ToastOptions) => string;
        close: (id: ToastTarget) => void;
        promise: <T>(
            promise: PromiseLike<T> | null | undefined,
            options?: PromiseToastOptions,
        ) => PromiseLike<T>;
        update: (id: ToastTarget, options: ToastOptions) => void;
    };

    type ToastWindow = Window & {
        Icons: {
            checkCircle: string;
            infoCircle: string;
            alertTriangle: string;
            xCircle: string;
            x: string;
        };
        toast: ToastAPI;
        Toast: ToastAPI;
    };

    const win = window as unknown as ToastWindow;
    const ICONS: Record<string, string | undefined> = {
        success: win.Icons.checkCircle,
        info: win.Icons.infoCircle,
        warning: win.Icons.alertTriangle,
        error: win.Icons.xCircle,
        loading: '<span class="spinner spinner-sm"></span>',
    };

    let viewport: HTMLElement | null = null;
    let viewportObserver: MutationObserver | null = null;
    let counter = 0;
    const timers = new Map<string, TimerState>();

    const schedule = (id: string, duration: number): void => {
        const previous = timers.get(id);
        if (previous && previous.handle) clearTimeout(previous.handle);
        if (!(duration > 0)) {
            timers.delete(id);
            return;
        }
        const state: TimerState = { remaining: duration, startedAt: 0, handle: null, paused: 0 };
        timers.set(id, state);
        state.startedAt = Date.now();
        state.handle = setTimeout(() => close(id), duration);
    };

    const pauseTimer = (id: string): void => {
        const state = timers.get(id);
        if (!state) return;
        if (state.paused === 0 && state.handle) {
            clearTimeout(state.handle);
            state.handle = null;
            state.remaining = Math.max(0, state.remaining - (Date.now() - state.startedAt));
        }
        state.paused += 1;
    };

    const resumeTimer = (id: string): void => {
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

    const ensureViewport = (): HTMLElement => {
        if (viewport) return viewport;
        viewport = document.querySelector<HTMLElement>(".toast-viewport");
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
                    const element = node as Element;
                    if (element.nodeType === 1 && element.classList.contains("toast") &&
                        !element.hasAttribute("data-leaving")) close(element);
                });
            });
        });
        viewportObserver.observe(viewport, { childList: true, subtree: true });
        return viewport;
    };

    const close = (id: ToastTarget): void => {
        const key = typeof id === "string" ? id : (id && id.id);
        const state = timers.get(key);
        if (state && state.handle) clearTimeout(state.handle);
        timers.delete(key);

        const el = typeof id === "string"
            ? document.getElementById(id)
            : id;
        if (!el || el.hasAttribute("data-leaving")) return;

        el.setAttribute("data-leaving", "");

        const remove = (): void => {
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

    const add = (options: ToastOptions = {}): string => {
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
            button.className = "btn btn-sm btn-secondary";
            button.type = "button";
            button.textContent = options.actionProps.children || "Action";
            const onClick = options.actionProps.onClick;
            if (onClick) {
                button.addEventListener("click", () => {
                    onClick();
                    close(id);
                });
            }
            actions.appendChild(button);
            el.appendChild(actions);
        }

        const dismiss = document.createElement("button");
        dismiss.className = "btn btn-icon btn-sm";
        dismiss.type = "button";
        dismiss.setAttribute("aria-label", "Dismiss");
        dismiss.innerHTML = win.Icons.x;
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

    const promise = <T>(
        promise: PromiseLike<T> | null | undefined,
        options: PromiseToastOptions = {},
    ): PromiseLike<T> => {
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

    const elUpdate = (id: ToastTarget, options: ToastOptions): void => {
        const el = typeof id === "string" ? document.getElementById(id) : id;
        if (!el) return;
        el.setAttribute("data-type", options.type || "default");
        el.setAttribute("role", options.type === "error" ? "alert" : "status");
        const icon = el.querySelector<HTMLElement>(".toast-icon");
        const markup = options.type === undefined ? undefined : ICONS[options.type];
        if (icon && markup) icon.innerHTML = markup;
        const title = el.querySelector<HTMLElement>(".toast-title");
        if (title && options.title) title.textContent = options.title;
        const description = el.querySelector<HTMLElement>(".toast-description");
        if (description && options.description) description.textContent = options.description;
        schedule(el.id, options.duration ?? 5000);
    };

    win.toast = { add, close, promise, update: elUpdate };
    win.Toast = win.toast;
})();
