(() => {
    type ModalHost = HTMLElement & {
        dataset: DOMStringMap & { modalReady?: string };
        _modalOverlay?: HTMLDivElement | null;
        _modalTrigger?: HTMLElement | null;
        _modalDetachTimer?: ReturnType<typeof setTimeout> | null;
    };

    type ModalTrigger = HTMLElement & {
        dataset: DOMStringMap & { modalOpenReady?: string; modalOpen?: string };
    };

    type ModalCloseButton = HTMLElement & {
        dataset: DOMStringMap & { modalCloseReady?: string };
    };

    type ModalAPI = {
        open(host: HTMLElement | null | undefined, trigger?: HTMLElement | null): void;
        close(host: HTMLElement | null | undefined): void;
        init(root?: ParentNode): void;
        destroy(host: HTMLElement | null | undefined): void;
    };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const FOCUSABLE =
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
    const stack: ModalHost[] = [];
    let uid = 0;
    let previousBodyPadding = "";
    let scrollbarGap = 0;

    // Hiding the body scrollbar changes the viewport width and shifts the page.
    // Compensate only while at least one modal is open, and restore whatever
    // inline padding the consumer had before.
    const lockScroll = (): void => {
        scrollbarGap = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
        previousBodyPadding = document.body.style.getPropertyValue("padding-inline-end");
        if (scrollbarGap) {
            document.body.style.setProperty(
                "padding-inline-end",
                `calc(${previousBodyPadding || "0px"} + ${scrollbarGap}px)`
            );
        }
        document.body.classList.add("modal-open");
    };

    const unlockScroll = (): void => {
        document.body.classList.remove("modal-open");
        if (previousBodyPadding) {
            document.body.style.setProperty("padding-inline-end", previousBodyPadding);
        } else {
            document.body.style.removeProperty("padding-inline-end");
        }
        previousBodyPadding = "";
        scrollbarGap = 0;
    };

    const focusable = (host: HTMLElement): HTMLElement[] =>
        Array.from(host.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);

    const cancelDetachTimer = (host: ModalHost): void => {
        if (host._modalDetachTimer) {
            clearTimeout(host._modalDetachTimer);
            host._modalDetachTimer = null;
        }
    };

    const closeIfDetached = (host: ModalHost): void => {
        if (stack.includes(host) && !host.isConnected) close(host);
    };

    // A host moved in the DOM is allowed a short window to be reattached before
    // the passive observer disposes of it. The prune() below is the authoritative
    // cleanup used whenever modal state is consulted.
    const scheduleDetachTimer = (host: ModalHost): void => {
        if (host._modalDetachTimer) return;
        host._modalDetachTimer = setTimeout(() => {
            host._modalDetachTimer = null;
            closeIfDetached(host);
        }, 1000);
    };

    const prune = (): void => {
        [...stack].forEach((host) => {
            cancelDetachTimer(host);
            closeIfDetached(host);
        });
    };

    const hostsWithin = (node: Node): ModalHost[] =>
        stack.filter((host) => node === host ||
            (typeof node.contains === "function" && node.contains(host)));

    let detachObserver: MutationObserver | null = null;
    const ensureDetachObserver = (): void => {
        if (detachObserver || !document.body) return;
        detachObserver = new MutationObserver((records) => {
            records.forEach((record) => {
                record.removedNodes.forEach((node) => hostsWithin(node).forEach(scheduleDetachTimer));
                record.addedNodes.forEach((node) => hostsWithin(node).forEach(cancelDetachTimer));
            });
        });
        detachObserver.observe(document.body, { childList: true, subtree: true });
    };

    const open = (host: HTMLElement | null | undefined, trigger?: HTMLElement | null): void => {
        if (!host) return;
        const modalHost = host as ModalHost;
        if (stack.includes(modalHost)) return;
        ensureDetachObserver();
        prune();

        let overlay = modalHost._modalOverlay;
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.className = "modal-overlay";
            overlay.addEventListener("click", () => close(modalHost));
            modalHost._modalOverlay = overlay;
        }
        document.body.appendChild(overlay);

        modalHost.hidden = false;
        modalHost.setAttribute("data-open", "");

        if (!stack.length) lockScroll();
        stack.push(modalHost);

        const target = modalHost.querySelector<HTMLElement>("[autofocus]") || focusable(modalHost)[0];
        // A scrollable dialog must open at the top: focusing a footer button
        // otherwise scrolls its own content into view before the user reads it.
        const scrollEl = modalHost.querySelector(".simplebar-content-wrapper") || modalHost;
        scrollEl.scrollTop = 0;
        if (target) target.focus({ preventScroll: true });

        if (trigger && trigger !== modalHost) {
            trigger.setAttribute("aria-expanded", "true");
            trigger.setAttribute("aria-haspopup", "dialog");
            if (!modalHost.id) modalHost.id = `modal-${++uid}`;
            trigger.setAttribute("aria-controls", modalHost.id);
            modalHost._modalTrigger = trigger;
        }
    };

    const close = (host: HTMLElement | null | undefined): void => {
        if (!host) return;
        const modalHost = host as ModalHost;
        if (!stack.includes(modalHost)) return;

        cancelDetachTimer(modalHost);
        modalHost.removeAttribute("data-open");
        modalHost.hidden = true;
        if (modalHost._modalOverlay) modalHost._modalOverlay.remove();

        stack.splice(stack.indexOf(modalHost), 1);
        if (!stack.length) unlockScroll();

        const trigger = modalHost._modalTrigger;
        if (trigger) {
            trigger.setAttribute("aria-expanded", "false");
            trigger.focus();
            modalHost._modalTrigger = null;
        }

        modalHost.dispatchEvent(new CustomEvent("modalclose", { bubbles: true }));
    };

    document.addEventListener("keydown", (event: KeyboardEvent) => {
        prune();
        if (!stack.length) return;
        const host = stack[stack.length - 1];

        if (event.key === "Escape") {
            // A floating layer inside the dialog owns Escape first; closing the
            // dialog at the same time leaves focus on a removed element.
            const openLayer = document.querySelector(
                '.dropdown-menu[data-open], .context-menu[data-open], .popover[data-open], ' +
                '.tooltip[data-open], .hover-card[data-open], .menubar-menu[data-open], ' +
                '.select[data-open], .combobox[data-open]'
            );
            if (openLayer && host.contains(openLayer)) return;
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

    function init(root: ParentNode = document): void {
        findAll(root, "[data-modal]").forEach((node) => {
            const host = node as ModalHost;
            if (host.dataset.modalReady) return;
            host.dataset.modalReady = "true";
            host.hidden = true;
        });

        findAll(root, "[data-modal-open]").forEach((node) => {
            const trigger = node as ModalTrigger;
            if (trigger.dataset.modalOpenReady) return;
            trigger.dataset.modalOpenReady = "true";
            trigger.setAttribute("aria-expanded", "false");
            trigger.setAttribute("aria-haspopup", "dialog");
            if (trigger.dataset.modalOpen) {
                trigger.setAttribute("aria-controls", trigger.dataset.modalOpen);
            }
            trigger.addEventListener("click", (event) => {
                event.stopPropagation();
                const host = document.getElementById(trigger.dataset.modalOpen as string);
                open(host, trigger);
            });
        });

        findAll(root, "[data-modal-close]").forEach((node) => {
            const button = node as ModalCloseButton;
            if (button.dataset.modalCloseReady) return;
            button.dataset.modalCloseReady = "true";
            button.addEventListener("click", () => {
                close(button.closest<HTMLElement>("[data-modal]"));
            });
        });
    }

    const destroy = (host: HTMLElement | null | undefined): void => {
        if (!host) return;
        close(host);
        host.remove();
    };

    (window as unknown as Window & { Modal: ModalAPI }).Modal = { open, close, init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
