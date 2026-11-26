/** Query a subtree including the root element itself. */
export const findAll = (root, selector) => {
    const self = root.matches?.(selector) ? [root] : [];
    return [...self, ...root.querySelectorAll(selector)];
};
