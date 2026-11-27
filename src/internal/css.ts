/** Resolve a custom property to a concrete computed value.
 *
 * getPropertyValue() returns custom properties verbatim, so a token such as
 * `calc(var(--u) * 2)` must be applied to a real property on a probe element
 * before it can be handed to a canvas library or read as a number.
 */
export function resolveToken(name: string, property = "font-size"): string {
  const probe = document.createElement("div");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.setProperty(property, `var(${name})`);
  document.documentElement.appendChild(probe);
  const resolved = getComputedStyle(probe).getPropertyValue(property).trim();
  probe.remove();
  return resolved;
}
