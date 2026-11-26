import "./vendor-modules.js";
export * from "./internal/exports.js";
// Passive scrollbars on containers that only scroll are wired up once the
// document is ready, preserving the classic script-tag behavior.
import { ScrollArea as PassiveScrollArea } from "./components/scroll-area/scroll-area.js";
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => PassiveScrollArea.init(), { once: true });
}
else {
    PassiveScrollArea.init();
}
