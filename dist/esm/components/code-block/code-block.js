"use strict";
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];
    const COPY_FEEDBACK_MS = 1500;
    let loadListenerRegistered = false;
    let uid = 0;
    function copyIcon() {
        const holder = document.createElement("span");
        holder.innerHTML = window.Icons.copy;
        return holder.firstElementChild;
    }
    function init(root = document) {
        const prism = window.Prism;
        if (!prism) {
            if (!loadListenerRegistered) {
                loadListenerRegistered = true;
                window.addEventListener("load", () => {
                    if (window.Prism)
                        init(root);
                }, { once: true });
            }
            return;
        }
        prism.manual = true;
        findAll(root, ".code-block").forEach((node) => {
            const block = node;
            if (block.dataset.codeBlockReady)
                return;
            block.dataset.codeBlockReady = "true";
            const code = block.querySelector("code[class*='language-']");
            if (code)
                prism.highlightElement(code);
            const content = block.querySelector(".code-block-content");
            if (block.classList.contains("line-numbers") && content && code) {
                let rows = content.querySelector(".line-numbers-rows");
                if (!rows) {
                    rows = document.createElement("div");
                    rows.className = "line-numbers-rows";
                    content.appendChild(rows);
                }
                const count = (code.textContent || "").split("\n").length;
                if (rows.childElementCount !== count) {
                    rows.innerHTML = Array.from({ length: count }, () => "<span></span>").join("");
                }
            }
            block.querySelectorAll(".line-highlight[data-line]").forEach((band) => {
                const target = band.closest(".code-block-content") || content;
                if (!target)
                    return;
                const style = getComputedStyle(target);
                const lineHeight = parseFloat(style.lineHeight) || 21;
                const paddingTop = parseFloat(style.paddingTop) || 0;
                const [from, rawTo] = String(band.dataset.line).split("-").map(Number);
                const to = Number.isFinite(rawTo) ? rawTo : from;
                if (!Number.isFinite(from))
                    return;
                band.style.insetBlockStart = `${paddingTop + Math.max(0, from - 1) * lineHeight}px`;
                band.style.blockSize = `${Math.max(1, to - from + 1) * lineHeight}px`;
            });
            const collapsedHeight = Number(block.dataset.collapsedHeight);
            if (content && collapsedHeight > 0) {
                if (!content.id)
                    content.id = `code-block-content-${++uid}`;
                content.style.maxHeight = `${collapsedHeight}px`;
                content.style.overflowY = "hidden";
                const button = document.createElement("button");
                button.className = "code-block-show-more";
                button.type = "button";
                button.textContent = "Show more";
                button.setAttribute("aria-controls", content.id);
                button.setAttribute("aria-expanded", "false");
                button.addEventListener("click", () => {
                    const expanded = block.hasAttribute("data-expanded");
                    if (expanded) {
                        block.removeAttribute("data-expanded");
                        content.style.maxHeight = `${collapsedHeight}px`;
                        button.textContent = "Show more";
                        button.setAttribute("aria-expanded", "false");
                    }
                    else {
                        block.setAttribute("data-expanded", "");
                        content.style.maxHeight = "";
                        button.textContent = "Show less";
                        button.setAttribute("aria-expanded", "true");
                    }
                });
                block.appendChild(button);
            }
            const copy = block.querySelector(".code-block-copy");
            if (copy) {
                copy.classList.add("btn-icon");
                copy.replaceChildren(copyIcon());
                const defaultLabel = copy.getAttribute("aria-label") || "Copy code";
                copy.setAttribute("aria-label", defaultLabel);
                let feedbackTimer;
                const feedback = (message) => {
                    clearTimeout(feedbackTimer);
                    copy.setAttribute("aria-label", message);
                    feedbackTimer = setTimeout(() => {
                        copy.setAttribute("aria-label", defaultLabel);
                    }, COPY_FEEDBACK_MS);
                };
                copy.addEventListener("click", async () => {
                    if (!code)
                        return;
                    try {
                        await navigator.clipboard.writeText(code.textContent);
                        feedback("Copied");
                    }
                    catch (error) {
                        // Clipboard access can be denied by the browser; report
                        // the failure in the accessible label and the console.
                        feedback("Copy failed");
                        console.warn("CodeBlock: clipboard write failed", error);
                    }
                });
            }
        });
    }
    window.CodeBlock = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
