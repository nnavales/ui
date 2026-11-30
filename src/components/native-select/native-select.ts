import { initOnce } from "../../internal/dom.js";
import { Icons } from "../icon/icons.js";


function init(root: ParentNode = document): void {
 initOnce<HTMLElement>(root, ".native-select-wrapper", "nativeSelectReady", (wrapper) => {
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
