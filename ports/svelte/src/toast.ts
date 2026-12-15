/**
 * Toasts are imperative by design in the engine: there is no host
 * element for Svelte to own. The Svelte surface re-exports the engine
 * API (`show`, `dismiss`, `update`, `promise`) unchanged, so call
 * sites look identical in both worlds.
 */
export { Toast } from "../../../system/dist/esm/components/toast/toast.js";
export type {
  PromiseToastOptions,
  ToastAPI,
  ToastActionOptions,
  ToastController,
  ToastOptions,
  ToastType,
} from "../../../system/dist/esm/components/toast/toast.js";
