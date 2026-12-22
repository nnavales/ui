import { useEffect, useLayoutEffect, useRef } from "react";
import type { Ref, RefObject } from "react";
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

export type UiComponentOptions<TController extends ComponentController> = {
  /** Forwarded CustomEvents by name, for example `{ selectchange: onSelectChange }`. */
  events?: UiEventHandlers;
  /** Receives the engine controller on mount and `undefined` on unmount. */
  controllerRef?: Ref<ElementController<TController, HTMLElement>>;
  /** Callback form of `controllerRef`, for callers that already hold the controller in state. */
  onController?: (controller: ElementController<TController, HTMLElement> | undefined) => void;
  /**
   * Change this value to destroy and re-initialize the engine.
   * Use it for props the engine reads once at mount, such as item lists.
   */
  remountKey?: unknown;
};

// Layout effects run before paint on the client. On the server this
// falls back to passive effects, which never run during SSR render.
export const useIsomorphicLayoutEffect: typeof useEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Merge a consumer ref with an internal ref object. */
export const mergeRefs =
  <T,>(...refs: readonly (Ref<T> | undefined)[]) =>
  (node: T | null): void => {
    for (const ref of refs) assignControllerRef(ref, node);
  };

export const assignControllerRef = <T>(ref: Ref<T> | undefined, value: T | null): void => {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(value);
    return;
  }
  ref.current = value;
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
 * Mounts a vanilla engine component onto the host element and tears it
 * down on unmount. Event handlers and controller sinks are read through
 * refs updated every commit, so fresh inline callbacks never remount
 * the engine. Only an explicit `remountKey` change re-initializes it.
 */
export function useUiComponent<TController extends ComponentController>(
  hostRef: RefObject<HTMLElement | null>,
  api: ComponentApi<HTMLElement, TController>,
  options: UiComponentOptions<TController> = {},
): void {
  const { events, controllerRef, onController, remountKey } = options;

  const eventsRef = useRef(events);
  const controllerRefRef = useRef(controllerRef);
  const onControllerRef = useRef(onController);

  useIsomorphicLayoutEffect(() => {
    eventsRef.current = events;
    controllerRefRef.current = controllerRef;
    onControllerRef.current = onController;
  });

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const subscriptions = new Map<string, EventListener>();
    for (const name of Object.keys(eventsRef.current ?? {})) {
      const listener: EventListener = (event) => {
        if (!(event instanceof CustomEvent)) return;
        // Look the handler up at event time so the latest callback
        // wins without remounting the engine.
        eventsRef.current?.[name]?.(event.detail as never);
      };
      subscriptions.set(name, listener);
      host.addEventListener(name, listener);
    }

    const controllers = api.init(host);
    // Engines whose selector also matches a descendant register a stub
    // controller for it. Prefer the controller bound to our own host.
    const controller =
      controllers.find((candidate) => candidate.element === host) ?? controllers[0];
    assignControllerRef(controllerRefRef.current, controller ?? null);
    onControllerRef.current?.(controller);

    return () => {
      subscriptions.forEach((listener, name) => {
        host.removeEventListener(name, listener);
      });
      assignControllerRef(controllerRefRef.current, null);
      onControllerRef.current?.(undefined);
      api.destroy(host);
    };
    // Event handlers and controller sinks flow through refs on purpose.
    // The engine must remount only when the caller changes remountKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hostRef, api, remountKey]);
}
