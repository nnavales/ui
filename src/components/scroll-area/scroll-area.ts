import { type ComponentApi, type ElementController, createComponent } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";

export type ScrollAreaHandle = {
    destroy(): void;
};

const scrollArea = createComponent<HTMLElement, ScrollAreaHandle>(".scroll-area", (el) => {
    const horizontal = el.getAttribute("aria-orientation") === "horizontal";

    el.style.overflowX = horizontal ? "auto" : "";
    el.style.overflowY = horizontal ? "hidden" : "auto";

    if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
    if (!el.getAttribute("role")) el.setAttribute("role", "region");

    if (!el.getAttribute("aria-label")) {
        el.setAttribute(
            "aria-label",
            t("scrollArea.label", resolveLocale(el).language)
        );
    }

    return {
        destroy(): void {},
    };
});

export type ScrollAreaApi = ComponentApi<HTMLElement, ScrollAreaHandle>;

export const ScrollArea: ScrollAreaApi = {
    init(root: ParentNode = document): ElementController<ScrollAreaHandle>[] {
        return scrollArea.init(root);
    },
    of: scrollArea.of,
    destroy: scrollArea.destroy,
};
