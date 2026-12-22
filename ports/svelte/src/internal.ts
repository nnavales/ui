import type {
  ComponentApi,
  ComponentController,
  ElementController,
} from "../../../system/dist/esm/internal/component.js";

/** Join class fragments, dropping falsey ones. */
export const cx = (
  ...parts: readonly (string | false | null | undefined)[]
): string => parts.filter(Boolean).join(" ");

/**
 * Detail handlers keyed by the engine's CustomEvent names.
 * The `never` parameter lets any concretely typed handler fit;
 * the engine is the only event source, so the detail shape is
 * guaranteed by its exported `*ChangeDetail` types.
 */
export type UiEventHandlers = Readonly<
  Record<string, ((detail: never) => void) | undefined>
>;

export type UiActionParams<TController extends ComponentController> = {
  /** Forwarded CustomEvents by name, for example `{ selectchange: onValueChange }`. */
  events?: UiEventHandlers;
  /** Receives the engine controller on mount and `undefined` on unmount. */
  onController?: (controller: ElementController<TController, HTMLElement> | undefined) => void;
  /**
   * Change this value to destroy and re-initialize the engine.
   * Use it for props the engine reads once at mount, such as item lists.
   */
  remountKey?: unknown;
};

export type PeerModuleSpecifier = "@nnavales/ui/echarts.js" | "@nnavales/ui/prism.js";

const peerLoads = new Map<PeerModuleSpecifier, Promise<void>>();

/**
 * Loads an optional peer bundle (ECharts or Prism) through the package
 * subpath so the consumer's bundler resolves it, then exposes it under
 * the global name the engine reads through `getPeer`. Loading happens
 * in client effects only. A failed load resolves anyway: the engine
 * degrades on its own when the peer is absent.
 */
export function loadPeerModule(
  specifier: PeerModuleSpecifier,
  globalName: string,
): Promise<void> {
  let pending = peerLoads.get(specifier);
  if (!pending) {
    pending = (async () => {
      try {
        // Literal specifiers only. A variable specifier is invisible to
        // bundlers, which would leave a bare import the browser cannot
        // resolve. Each branch loads through the package subpath.
        const peerModule: unknown =
          specifier === "@nnavales/ui/echarts.js"
            ? await import("@nnavales/ui/echarts.js")
            : await import("@nnavales/ui/prism.js");
        const globals = window as unknown as Record<string, unknown>;
        if (globals[globalName] === undefined) {
          const candidate =
            (peerModule as { default?: unknown } | null)?.default ?? peerModule;
          const record =
            candidate !== null && typeof candidate === "object"
              ? (candidate as Record<string, unknown>)
              : null;
          const library = record?.[globalName] ?? candidate;
          const requiredMethod =
            globalName === "echarts" ? "init" : "highlightElement";
          if (
            library !== null &&
            typeof library === "object" &&
            typeof (library as Record<string, unknown>)[requiredMethod] === "function"
          ) {
            globals[globalName] = library;
          }
        }
      } catch {
        // The engine renders its own unavailable state without the peer.
      }
    })();
    peerLoads.set(specifier, pending);
  }
  return pending;
}

/**
 * Creates a Svelte action that mounts a vanilla engine component on a
 * node and tears it down on unmount. Parameter updates never remount
 * unless `remountKey` changes; event handlers are looked up at event
 * time so fresh inline callbacks always win.
 */
export function createUiAction<TController extends ComponentController>(
  api: ComponentApi<HTMLElement, TController>,
) {
  return function uiAction(node: HTMLElement, initial: UiActionParams<TController> = {}) {
    let current = initial;
    let destroyed = false;

    const subscriptions = new Map<string, EventListener>();
    const subscribe = (name: string): void => {
      if (subscriptions.has(name)) return;
      const listener: EventListener = (event) => {
        if (!(event instanceof CustomEvent)) return;
        current.events?.[name]?.(event.detail as never);
      };
      subscriptions.set(name, listener);
      node.addEventListener(name, listener);
    };

    const start = (): void => {
      Object.keys(current.events ?? {}).forEach(subscribe);
      const controllers = api.init(node);
      const controller =
        controllers.find((candidate) => candidate.element === node) ?? controllers[0];
      current.onController?.(controller);
    };

    const stop = (): void => {
      subscriptions.forEach((listener, name) => node.removeEventListener(name, listener));
      subscriptions.clear();
      current.onController?.(undefined);
      api.destroy(node);
    };

    start();

    return {
      update(next: UiActionParams<TController> = {}): void {
        if (destroyed) return;
        const remount = next.remountKey !== current.remountKey;
        current = next;
        Object.keys(current.events ?? {}).forEach(subscribe);
        if (remount) {
          stop();
          start();
        }
      },
      destroy(): void {
        destroyed = true;
        stop();
      },
    };
  };
}
