import { Icons } from "../../../system/dist/esm/components/icon/icons.js";

/**
 * Internal glyph registry shared by the wrappers. The icon set is not
 * part of the public API in any port: consumers pass their own SVG
 * nodes as children wherever an icon slot exists.
 */
export { Icons };

export type IconName = Exclude<keyof typeof Icons, "hydrate" | "create">;
