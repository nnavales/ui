import "./vendor-modules.js";
export * from "./internal/exports.js";

// Passive scrollbars are wired up once the document is ready.
import { whenReady } from "./internal/dom.js";
import { ScrollArea } from "./components/scroll-area/scroll-area.js";
whenReady(() => ScrollArea.init());
