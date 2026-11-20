(() => {
    const FOCUSABLE =
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
    const stack = [];

    const focusable = (host) =>
        Array.from(host.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);

    const open = (host, trigger) => {
        if (!host || stack.includes(host)) return;

        let overlay = host._modalOverlay;
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.className = "modal-overlay";
            overlay.addEventListener("click", () => close(host));
            host._modalOverlay = overlay;
        }
        document.body.appendChild(overlay);

        host.hidden = false;
        host.setAttribute("data-open", "");

        stack.push(host);
        document.body.classList.add("modal-open");

        const target = host.querySelector("[autofocus]") || focusable(host)[0];
        if (target) target.focus();

        trigger.setAttribute("aria-expanded", "true");
        host._modalTrigger = trigger;
    };

    const close = (host) => {
        if (!host || !stack.includes(host)) return;

        host.removeAttribute("data-open");
        host.hidden = true;
        if (host._modalOverlay) host._modalOverlay.remove();

        stack.splice(stack.indexOf(host), 1);
        if (!stack.length) document.body.classList.remove("modal-open");

        const trigger = host._modalTrigger;
        if (trigger) {
            trigger.setAttribute("aria-expanded", "false");
            trigger.focus();
            host._modalTrigger = null;
        }

        host.dispatchEvent(new CustomEvent("modalclose", { bubbles: true }));
    };

    document.addEventListener("keydown", (event) => {
        if (!stack.length) return;
        const host = stack[stack.length - 1];

        if (event.key === "Escape") {
            event.preventDefault();
            close(host);
            return;
        }

        if (event.key === "Tab") {
            const items = focusable(host);
            if (!items.length) {
                event.preventDefault();
                return;
            }
            const first = items[0];
            const last = items[items.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            } else if (!host.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    function init(root = document) {
        root.querySelectorAll("[data-modal]").forEach((host) => {
            if (host.dataset.modalReady) return;
            host.dataset.modalReady = "true";
            host.hidden = true;
        });

        root.querySelectorAll("[data-modal-open]").forEach((trigger) => {
            if (trigger.dataset.modalOpenReady) return;
            trigger.dataset.modalOpenReady = "true";
            trigger.setAttribute("aria-expanded", "false");
            trigger.addEventListener("click", (event) => {
                event.stopPropagation();
                const host = document.getElementById(trigger.dataset.modalOpen);
                open(host, trigger);
            });
        });

        root.querySelectorAll("[data-modal-close]").forEach((button) => {
            if (button.dataset.modalCloseReady) return;
            button.dataset.modalCloseReady = "true";
            button.addEventListener("click", () => {
                close(button.closest("[data-modal]"));
            });
        });
    }

    window.Modal = { open, close, init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
