declare const open: (host: HTMLElement | null | undefined, trigger?: HTMLElement | null) => void;
declare const close: (host: HTMLElement | null | undefined) => void;
declare function init(root?: ParentNode): void;
declare const destroy: (host: HTMLElement | null | undefined) => void;
export declare const Modal: {
    open: typeof open;
    close: typeof close;
    init: typeof init;
    destroy: typeof destroy;
};
export {};
