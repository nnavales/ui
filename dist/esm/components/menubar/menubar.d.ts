type MenubarRoot = HTMLElement & {
    dataset: DOMStringMap & {
        menubarReady?: string;
    };
};
declare function init(root?: ParentNode): void;
declare const destroy: (host?: MenubarRoot) => void;
export declare const Menubar: {
    init: typeof init;
    destroy: typeof destroy;
};
export {};
