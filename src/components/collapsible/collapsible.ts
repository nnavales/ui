import { emit, initOnce } from "../../internal/dom.js";
interface CollapsibleController {
 setOpen(open: boolean): void;
 toggle(): void;
}

type CollapsibleWrapper = HTMLElement & CollapsibleController & {
 dataset: DOMStringMap & { collapsibleReady?: string };
};


let uid = 0;

function init(root: ParentNode = document): void {
 initOnce<CollapsibleWrapper>(root, ".collapsible", "collapsibleReady", (collapsible) => {

 const trigger = collapsible.querySelector<HTMLElement>(".collapsible-trigger");
 if (!trigger) return;

 const isOpen = (): boolean => collapsible.hasAttribute("data-open");

 const setOpen = (open: boolean): void => {
 if (open === isOpen()) return;
 collapsible.toggleAttribute("data-open", open);
 trigger.setAttribute("aria-expanded", String(open));
 emit(collapsible, "collapsiblechange", { open });
 };

 trigger.setAttribute("aria-expanded", String(isOpen()));
 const content = collapsible.querySelector<HTMLElement>(".collapsible-content");
 if (content) {
 const id = ++uid;
 if (!trigger.id) trigger.id = `collapsible-trigger-${id}`;
 if (!content.id) content.id = `collapsible-content-${id}`;
 trigger.setAttribute("aria-controls", content.id);
 content.setAttribute("role", "region");
 content.setAttribute("aria-labelledby", trigger.id);
 }
 trigger.addEventListener("click", () => setOpen(!isOpen()));

 collapsible.setOpen = setOpen;
 collapsible.toggle = () => setOpen(!isOpen());
 });
}

export const Collapsible = { init };
