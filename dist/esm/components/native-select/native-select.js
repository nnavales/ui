"use strict";
(() => {
    "use strict";
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];
    function init(root = document) {
        findAll(root, ".native-select-wrapper").forEach((node) => {
            const wrapper = node;
            if (wrapper.dataset.nativeSelectReady)
                return;
            wrapper.dataset.nativeSelectReady = "true";
            if (!wrapper.querySelector(".native-select-icon")) {
                wrapper.appendChild(window.Icons.create("chevronDown", "native-select-icon"));
            }
        });
    }
    window.NativeSelect = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
