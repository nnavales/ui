/** Typed access to third-party globals supplied as peer scripts. */
export const getPeer = <T>(name: string): T | undefined =>
    (window as unknown as Record<string, T | undefined>)[name];
