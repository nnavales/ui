interface ProgressController {
    getValue(): number;
    setValue(next: number): void;
}

type ProgressWrapper = HTMLElement & ProgressController & {
    dataset: DOMStringMap & { progressReady?: string };
};

type ProgressAPI = {
    init(root?: ParentNode): void;
};

(() => {
    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => {
        const self = root.matches?.(selector) ? [root as unknown as Element] : [];
        return [...self, ...root.querySelectorAll(selector)];
    };

    function init(root: ParentNode = document): void {
        findAll(root, ".progress-wrapper").forEach((node) => {
            const wrapper = node as ProgressWrapper;
            if (wrapper.dataset.progressReady) return;
            wrapper.dataset.progressReady = "true";

            const bar = wrapper.querySelector<HTMLProgressElement>(".progress");
            if (!bar) return;

            const output = wrapper.querySelector<HTMLElement>(".progress-value");
            const max = Number(bar.max) || 100;
            let value = Number(bar.value) || 0;

            const render = (): void => {
                bar.value = value;
                if (output) output.textContent = `${Math.round((value / max) * 100)}%`;
            };

            wrapper.getValue = (): number => value;
            wrapper.setValue = (next: number): void => {
                value = Math.max(0, Math.min(max, Number(next) || 0));
                render();
                wrapper.dispatchEvent(
                    new CustomEvent("progresschange", {
                        detail: { value },
                        bubbles: true,
                    })
                );
            };

            render();
        });
    }

    (window as unknown as Window & { Progress: ProgressAPI }).Progress = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
