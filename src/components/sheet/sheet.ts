import { type ComponentApi, createComponent, type ComponentController, type OpenableController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";
import { Modal } from "../modal/modal.js";

export type SheetController = ComponentController & OpenableController;

const component = createComponent<HTMLElement, SheetController>(".sheet", (sheet) => {
  sheet.querySelectorAll(".sheet-close").forEach((el) => el.remove());

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-icon sheet-close modal-close";
  button.setAttribute("aria-label", t("common.close", resolveLocale(sheet).language));
  button.innerHTML = Icons.x;
  sheet.appendChild(button);

  const onClick = (): void => {
    Modal.close(sheet);
  };
  button.addEventListener("click", onClick);

  return {
    open: (): void => Modal.open(sheet),
    close: (): void => Modal.close(sheet),
    toggle: (): void => {
      if (sheet.hasAttribute("data-open")) Modal.close(sheet);
      else Modal.open(sheet);
    },
    isOpen: (): boolean => sheet.hasAttribute("data-open"),
    destroy(): void {
      button.removeEventListener("click", onClick);
    },
  };
});

export const Sheet: ComponentApi<HTMLElement, SheetController> = component;
