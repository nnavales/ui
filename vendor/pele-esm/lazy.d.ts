// Pele lazy entry types. The runtime is the vendored ESM build in
// vendor/pele-esm/lazy.js; only the mount surface this component uses is
// declared here.
export type PeleMounted = {
  readonly result: { svg: string } | undefined;
  readonly error: unknown;
  update(text: string): void;
  refresh(): void;
  destroy(): void;
};

export type PeleMountOptions = {
  links?: boolean;
  images?: boolean;
  zoom?: boolean | "auto" | Record<string, unknown>;
  onError?: (error: unknown) => void;
  [key: string]: unknown;
};

export declare function mountAsync(
  element: HTMLElement,
  text: string,
  options?: PeleMountOptions,
): Promise<PeleMounted>;
