(() => {
    function init(root = document) {
        root.querySelectorAll(".textarea-wrapper").forEach((wrapper) => {
            if (wrapper.dataset.resizeReady) return;
            wrapper.dataset.resizeReady = "true";

            const textarea = wrapper.querySelector(".textarea");
            if (!textarea || textarea.disabled) return;

            let startY = 0;
            let startHeight = 0;

            const onMove = (event) => {
                const min = parseFloat(getComputedStyle(textarea).minHeight) || 80;
                const next = Math.max(min, startHeight + event.clientY - startY);
                textarea.style.height = `${next}px`;
            };

            const onUp = () => {
                document.removeEventListener("pointermove", onMove);
                document.removeEventListener("pointerup", onUp);
                document.body.style.userSelect = "";
            };

            wrapper.addEventListener("pointerdown", (event) => {
                const rect = wrapper.getBoundingClientRect();
                const inGrip =
                    event.clientX >= rect.right - 20 && event.clientY >= rect.bottom - 20;

                if (!inGrip) return;

                event.preventDefault();
                startY = event.clientY;
                startHeight = textarea.getBoundingClientRect().height;
                document.body.style.userSelect = "none";
                document.addEventListener("pointermove", onMove);
                document.addEventListener("pointerup", onUp);
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
