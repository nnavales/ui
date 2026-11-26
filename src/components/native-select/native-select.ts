import { findAll } from "../../internal/dom.js";
import { Icons } from "../icon/icons.js";


function init(root: ParentNode = document): void {
    findAll(root, ".native-select-wrapper").forEach((node) => {
        const wrapper = node as HTMLElement;
        if (wrapper.dataset.nativeSelectReady) return;
        wrapper.dataset.nativeSelectReady = "true";
        if (!wrapper.querySelector(".native-select-icon")) {
            wrapper.appendChild(
                Icons.create(
                    "chevronDown",
                    "native-select-icon",
                ),
            );
        }
    });
}

export const NativeSelect = { init };
