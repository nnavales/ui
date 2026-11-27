/** Resolve a custom property to a concrete computed value.
 *
 * getPropertyValue() returns custom properties verbatim, so a token such as
 * `calc(var(--u) * 2)` must be applied to a real property on a probe element
 * before it can be handed to a canvas library or read as a number.
 */
export declare function resolveToken(name: string, property?: string): string;
