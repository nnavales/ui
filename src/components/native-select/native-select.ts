(() => {
    "use strict";

    type SearchRoot = ParentNode & { matches?: (selector: string) => boolean };

    type NativeSelectAPI = {
        init(root?: SearchRoot): void;
    };

    type WindowWithIcons = Window & {
        Icons: { create(name: string, className?: string): HTMLElement };
    };

    type WindowWithNativeSelect = Window & { NativeSelect: NativeSelectAPI };

    const findAll = (root: SearchRoot, selector: string): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    function init(root: SearchRoot = document): void {
        findAll(root, ".native-select-wrapper").forEach((node) => {
            const wrapper = node as HTMLElement;
            if (wrapper.dataset.nativeSelectReady) return;
            wrapper.dataset.nativeSelectReady = "true";
            if (!wrapper.querySelector(".native-select-icon")) {
                wrapper.appendChild(
                    (window as unknown as WindowWithIcons).Icons.create(
                        "chevronDown",
                        "native-select-icon",
                    ),
                );
            }
        });
    }

    (window as unknown as WindowWithNativeSelect).NativeSelect = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
