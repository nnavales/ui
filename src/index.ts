import "./vendor-modules.js";
export * from "./internal/exports.js";

// Passive scrollbars are wired up once the document is ready.
import { ScrollArea as PassiveScrollArea } from "./components/scroll-area/scroll-area.js";
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => PassiveScrollArea.init(), { once: true });
} else {
    PassiveScrollArea.init();
}