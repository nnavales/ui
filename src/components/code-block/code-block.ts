import { createComponent, type ComponentApi, type ComponentController, type ElementController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";
import { getPeer } from "../../internal/environments.js";

interface PrismLike {
 manual: boolean;
 highlightElement(element: Element): void;
}

export type CodeBlockController = ComponentController;

const COPY_FEEDBACK_MS = 1500;
let loadListenerRegistered = false;
let loadListener: (() => void) | null = null;
let uid = 0;

function copyIcon(): Element | null {
 const holder = document.createElement("span");
 holder.innerHTML = Icons.copy;
 return holder.firstElementChild;
}

function mount(block: HTMLElement): CodeBlockController {
 const prism = getPeer<PrismLike>("Prism");
 const listeners: Array<() => void> = [];
 let feedbackTimer: ReturnType<typeof setTimeout> | undefined;
 const lang = resolveLocale(block).language;
 const strings = {
  showMore: t("codeBlock.showMore", lang),
  showLess: t("codeBlock.showLess", lang),
  copyCode: t("codeBlock.copyCode", lang),
  copied: t("codeBlock.copied", lang),
 };

 const code = block.querySelector("code[class*='language-']");
 if (code && prism) prism.highlightElement(code);
 const content = block.querySelector<HTMLElement>(".code-block-content");
 if (block.classList.contains("line-numbers") && content && code) {
 let rows = content.querySelector<HTMLElement>(".line-numbers-rows");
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
 block.querySelectorAll<HTMLElement>(".line-highlight[data-line]").forEach((band) => {
 const target = band.closest(".code-block-content") || content;
 if (!target) return;
 const style = getComputedStyle(target);
 const lineHeight = parseFloat(style.lineHeight) || 21;
 const paddingTop = parseFloat(style.paddingTop) || 0;
 const [from, rawTo] = String(band.dataset.line).split("-").map(Number);
 const to = Number.isFinite(rawTo) ? rawTo : from;
 if (!Number.isFinite(from)) return;
 band.style.insetBlockStart = `${paddingTop + Math.max(0, from - 1) * lineHeight}px`;
 band.style.blockSize = `${Math.max(1, to - from + 1) * lineHeight}px`;
 });

 const collapsedHeight =
 // getComputedStyle returns "" for custom properties on a detached node,
 // so read the inline declaration first; init may run before insertion.
 parseFloat(block.style.getPropertyValue("--code-block-collapsed-height")) ||
 parseFloat(getComputedStyle(block).getPropertyValue("--code-block-collapsed-height")) || 0;
 if (content && collapsedHeight > 0) {
 if (!content.id) content.id = `code-block-content-${++uid}`;
 content.style.maxHeight = `${collapsedHeight}px`;
 content.style.overflowY = "hidden";

 const button = document.createElement("button");
 button.className = "code-block-show-more";
 button.type = "button";
 button.textContent = strings.showMore;
 button.setAttribute("aria-controls", content.id);
 button.setAttribute("aria-expanded", "false");
 const onClick = (): void => {
 const expanded = button.getAttribute("aria-expanded") === "true";
 if (expanded) {
 content.style.maxHeight = `${collapsedHeight}px`;
 button.textContent = strings.showMore;
 button.setAttribute("aria-expanded", "false");
 } else {
 content.style.maxHeight = "";
 button.textContent = strings.showLess;
 button.setAttribute("aria-expanded", "true");
 }
 };
 button.addEventListener("click", onClick);
 block.appendChild(button);
 listeners.push(() => button.removeEventListener("click", onClick));
 }

 const copy = block.querySelector(".code-block-copy");
 if (copy) {
 copy.classList.add("btn-icon");
 const icon = copyIcon();
 if (icon) copy.replaceChildren(icon);
 const defaultLabel = copy.getAttribute("aria-label") || strings.copyCode;
 copy.setAttribute("aria-label", defaultLabel);
 const feedback = (message: string): void => {
 clearTimeout(feedbackTimer);
 copy.setAttribute("aria-label", message);
 feedbackTimer = setTimeout(() => {
 copy.setAttribute("aria-label", defaultLabel);
 }, COPY_FEEDBACK_MS);
 };

 const onCopyClick = async (): Promise<void> => {
 if (!code) return;
 try {
 await navigator.clipboard.writeText(code.textContent ?? "");
 feedback(strings.copied);
 } catch (error) {
 // Clipboard access can be denied by the browser; report
 // the failure in the accessible label and the console.
 feedback("Copy failed");
 console.warn("CodeBlock: clipboard write failed", error);
 }
 };
 copy.addEventListener("click", onCopyClick);
 listeners.push(() => copy.removeEventListener("click", onCopyClick));
 }

 return {
 destroy(): void {
 clearTimeout(feedbackTimer);
 feedbackTimer = undefined;
 for (const remove of listeners) remove();
 listeners.length = 0;
 },
 };
}

const component = createComponent<HTMLElement, CodeBlockController>(".code-block", mount);

export type CodeBlockApi = ComponentApi<HTMLElement, CodeBlockController>;

function init(root: ParentNode = document): ElementController<CodeBlockController>[] {
 const prism = getPeer<PrismLike>("Prism");
 if (!prism) {
 if (!loadListenerRegistered) {
 loadListenerRegistered = true;
 const listener = (): void => {
 loadListenerRegistered = false;
 loadListener = null;
 if (getPeer<PrismLike>("Prism")) init(root);
 };
 loadListener = listener;
 window.addEventListener("load", listener, { once: true });
 }
 return [];
 }
 prism.manual = true;
 return component.init(root);
}

function destroy(root: ParentNode = document): void {
 if (loadListener) {
 window.removeEventListener("load", loadListener);
 loadListener = null;
 loadListenerRegistered = false;
 }
 component.destroy(root);
}

export const CodeBlock: CodeBlockApi = { init, of: component.of, destroy };
