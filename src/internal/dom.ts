/** Query a subtree including the root element itself. */
export const findAll = (
  root: ParentNode & { matches?: (selector: string) => boolean },
  selector: string,
): Element[] => {
  const self = root.matches?.(selector) ? [root as unknown as Element] : [];
  return [...self, ...root.querySelectorAll(selector)];
};
