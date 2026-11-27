declare function init(root?: ParentNode): void;
declare const destroy: (host: ParentNode) => void;
export declare const Textarea: {
    init: typeof init;
    destroy: typeof destroy;
};
export {};
