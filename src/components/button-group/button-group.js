(() => {
    function init(root = document) {
        root.querySelectorAll(".btn-group").forEach((group) => {
            if (group.dataset.buttonGroupReady) return;
            group.dataset.buttonGroupReady = "true";

            const toggles = Array.from(group.querySelectorAll(".btn[aria-pressed]"));
            if (!toggles.length) return;

            toggles.forEach((button) => {
                button.addEventListener("click", () => {
                    if (button.getAttribute("aria-pressed") === "true") return;

                    toggles.forEach((other) => {
                        other.setAttribute("aria-pressed", String(other === button));
                    });
                    group.dispatchEvent(
                        new CustomEvent("buttongroupchange", {
                            detail: { value: button },
                            bubbles: true,
                        })
                    );
                });
            });
        });
    }

    window.ButtonGroup = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
