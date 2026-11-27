/** Query a subtree including the root element itself. */
export declare const findAll: (root: ParentNode & {
    matches?: (selector: string) => boolean;
}, selector: string) => Element[];
