import { Icons } from "../../../system/dist/esm/components/icon/icons.js";

/**
 * Internal glyph registry shared by the wrappers. The icon set is not
 * part of the public API in any port: consumers pass their own SVG
 * nodes as children wherever an icon slot exists.
 */
export { Icons };

export type IconName = Exclude<keyof typeof Icons, "hydrate" | "create">;

export type GlyphProps = {
  name: IconName;
  className?: string;
};

/** Internal glyph renderer for engine-owned icon slots. Not exported from the package entry. */
export function Glyph({ name, className }: GlyphProps) {
  return (
    <span
      className={className}
      data-icon={name}
      aria-hidden="true"
      // Glyph markup comes from the engine's fixed registry, never from props.
      dangerouslySetInnerHTML={{ __html: Icons[name] }}
    />
  );
}
