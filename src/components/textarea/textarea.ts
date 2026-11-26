type TextareaWrapper = HTMLElement & {
    dataset: DOMStringMap & { resizeReady?: string };
    _textareaResizeDown?: (event: PointerEvent) => void;
};

type TextareaAPI = {
    init(root?: ParentNode): void;
    destroy(host: ParentNode): void;
};

type WindowWithIcons = Window & {
    Icons: {
        create(name: string, className?: string): HTMLElement;
    };
};

(() => {
    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const GRIP_PX = 20;
    const DEFAULT_MIN_HEIGHT = 80;
    let dragCount = 0;
    const activeDrags = new Map<TextareaWrapper, () => void>();
    let detachObserver: MutationObserver | null = null;

    const ensureDetachObserver = (): void => {
        if (detachObserver || !document.body) return;
        detachObserver = new MutationObserver(() => {
            activeDrags.forEach((release, wrapper) => {
                if (!wrapper.isConnected) release();
            });
        });
        detachObserver.observe(document.body, { childList: true, subtree: true });
    };

    function init(root: ParentNode = document): void {
        ensureDetachObserver();
        findAll(root, ".textarea-wrapper").forEach((node) => {
            const wrapper = node as TextareaWrapper;
            if (wrapper.dataset.resizeReady) return;
            wrapper.dataset.resizeReady = "true";

            if (!wrapper.querySelector(".textarea-grip")) {
                wrapper.appendChild(
                    (window as unknown as WindowWithIcons).Icons.create("resize", "textarea-grip"),
                );
            }

            const textarea = wrapper.querySelector<HTMLTextAreaElement>(".textarea");
            if (!textarea || textarea.disabled) return;

            let startY = 0;
            let startHeight = 0;
            let minHeight = DEFAULT_MIN_HEIGHT;
            let activePointerId: number | null = null;

            const release = (): void => {
                if (!activeDrags.has(wrapper)) return;
                activeDrags.delete(wrapper);
                document.removeEventListener("pointermove", onMove);
                document.removeEventListener("pointerup", onUp);
                document.removeEventListener("pointercancel", onUp);
                if (activePointerId !== null) {
                    activePointerId = null;
                    dragCount = Math.max(0, dragCount - 1);
                    if (dragCount === 0) document.body.style.userSelect = "";
                }
            };

            const onMove = (event: PointerEvent): void => {
                if (!wrapper.isConnected) { release(); return; }
                if (activePointerId !== null && event.pointerId !== activePointerId) return;
                const next = Math.max(minHeight, startHeight + event.clientY - startY);
                textarea.style.height = `${next}px`;
            };

            const onUp = (event: PointerEvent): void => {
                if (event && activePointerId !== null && event.pointerId !== activePointerId) return;
                release();
            };

            const onDown = (event: PointerEvent): void => {
                if (activePointerId !== null) return;
                const rect = wrapper.getBoundingClientRect();
                const inGrip =
                    event.clientX >= rect.right - GRIP_PX && event.clientY >= rect.bottom - GRIP_PX;

                if (!inGrip) return;

                event.preventDefault();
                activePointerId = event.pointerId;
                minHeight = parseFloat(getComputedStyle(textarea).minHeight) || DEFAULT_MIN_HEIGHT;
                startY = event.clientY;
                startHeight = textarea.getBoundingClientRect().height;
                dragCount += 1;
                if (dragCount === 1) document.body.style.userSelect = "none";
                activeDrags.set(wrapper, release);
                ensureDetachObserver();
                document.addEventListener("pointermove", onMove);
                document.addEventListener("pointerup", onUp);
                document.addEventListener("pointercancel", onUp);
            };
            wrapper._textareaResizeDown = onDown;
            wrapper.addEventListener("pointerdown", onDown);
        });
    }

    const destroy = (host: ParentNode): void => {
        findAll(host, ".textarea-wrapper").forEach((node) => {
            const wrapper = node as TextareaWrapper;
            const release = activeDrags.get(wrapper);
            if (release) release();
            if (wrapper._textareaResizeDown) {
                wrapper.removeEventListener("pointerdown", wrapper._textareaResizeDown);
                delete wrapper._textareaResizeDown;
            }
            delete wrapper.dataset.resizeReady;
        });
    };

    (window as unknown as Window & { Textarea: TextareaAPI }).Textarea = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
