import { type ComponentApi, createComponent, type ComponentController } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { Icons } from "../icon/icons.js";
import { Modal } from "../modal/modal.js";

export type SheetController = ComponentController;

const component = createComponent<HTMLElement, SheetController>(".sheet", (sheet) => {
  sheet.querySelectorAll(".sheet-close").forEach((el) => el.remove());

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-icon sheet-close modal-close";
  button.setAttribute("aria-label", resolveLocale(sheet).language === "es" ? "Cerrar" : "Close");
  button.innerHTML = Icons.x;
  sheet.appendChild(button);

  const onClick = (): void => {
    Modal.close(sheet);
  };
  button.addEventListener("click", onClick);

  return {
    destroy(): void {
      button.removeEventListener("click", onClick);
    },
  };
});

export const Sheet: ComponentApi<HTMLElement, SheetController> = component;
