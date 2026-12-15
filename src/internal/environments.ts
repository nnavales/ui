/** Typed access to third-party globals supplied as peer scripts. */
export const getPeer = <T>(name: string): T | undefined =>
    (window as unknown as Record<string, T | undefined>)[name];

/* Sibling peer files shipped next to the classic bundle. Hosts never
   add peer tags: the script is injected on first use (like Pele's
   lazy modules), resolved from this bundle's own script tag. */
const bundleBase = (): URL => {
  const srcs = Array.from(document.scripts)
    .map((s) => s.src)
    .filter(Boolean);
  const classic = srcs.find(
    (src) => src.endsWith("/ui-library.js") || src.endsWith("/ui-library-pdf.js"),
  );
  if (classic) return new URL(".", classic);
  const esm = srcs.find((src) => src.endsWith("/esm/index.js"));
  if (esm) return new URL("../../", esm);
  return new URL(".", document.baseURI);
};
const PEER_FILES: Record<string, string> = { echarts: "echarts.js", Prism: "prism.js" };
const peerLoads = new Map<string, Promise<boolean>>();

export function loadPeer(name: string): Promise<boolean> {
  if (getPeer(name)) return Promise.resolve(true);
  const file = PEER_FILES[name];
  if (!file) return Promise.resolve(false);
  let pending = peerLoads.get(name);
  if (!pending) {
    pending = new Promise<boolean>((resolve) => {
      const script = document.createElement("script");
      script.src = new URL(file, bundleBase()).href;
      script.onload = () => resolve(Boolean(getPeer(name)));
      script.onerror = () => resolve(false);
      document.head.append(script);
    });
    peerLoads.set(name, pending);
  }
  return pending;
}

/** Resolve a custom property to a concrete computed value.
 *
 * getPropertyValue() returns custom properties verbatim, so a token such as
 * `calc(var(--u) * 2)` must be applied to a real property on a probe element
 * before it can be handed to a canvas library or read as a number.
 */
export function resolveToken(name: string, property = "font-size", root?: Element): string {
  const probe = document.createElement("div");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.setProperty(property, `var(${name})`);
  const parent = root || document.documentElement;
  parent.appendChild(probe);
  const resolved = getComputedStyle(probe).getPropertyValue(property).trim();
  probe.remove();
  return resolved;
}
