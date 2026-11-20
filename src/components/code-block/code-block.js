(() => {
    function init(root = document) {
        if (!window.Prism) return;
        window.Prism.manual = true;

        root.querySelectorAll(".code-block").forEach((block) => {
            if (block.dataset.codeBlockReady) return;
            block.dataset.codeBlockReady = "true";

            const code = block.querySelector("code[class*='language-']");
            if (code) window.Prism.highlightElement(code);

            const content = block.querySelector(".code-block-content");
            const collapsedHeight = Number(block.dataset.collapsedHeight);
            if (content && collapsedHeight > 0) {
                content.style.maxHeight = `${collapsedHeight}px`;
                content.style.overflowY = "hidden";

                const button = document.createElement("button");
                button.className = "code-block-show-more";
                button.type = "button";
                button.textContent = "Show more";
                button.addEventListener("click", () => {
                    const expanded = block.hasAttribute("data-expanded");
                    if (expanded) {
                        block.removeAttribute("data-expanded");
                        content.style.maxHeight = `${collapsedHeight}px`;
                        button.textContent = "Show more";
                    } else {
                        block.setAttribute("data-expanded", "");
                        content.style.maxHeight = "";
                        button.textContent = "Show less";
                    }
                });
                block.appendChild(button);
            }

            const copy = block.querySelector(".code-block-copy");
            if (copy) {
                copy.addEventListener("click", async () => {
                    if (!code) return;
                    try {
                        await navigator.clipboard.writeText(code.textContent);
                        const label = copy.querySelector(".code-block-copy-label");
                        if (label) {
                            const original = label.textContent;
                            label.textContent = "Copied";
                            setTimeout(() => { label.textContent = original; }, 1500);
                        }
                    } catch (_) {
                        
                    }
                });
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
