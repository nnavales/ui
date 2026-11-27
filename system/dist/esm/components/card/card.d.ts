type TrustedContent = {
    trustedHtml?: string;
    text?: unknown;
};
type ContentValue = string | TrustedContent | null | undefined;
type CardOptions = {
    className?: string;
    title?: string;
    description?: string;
    action?: ContentValue;
    content?: ContentValue;
    footer?: ContentValue;
};
declare function render(el: HTMLElement | null, options?: CardOptions): HTMLElement | null;
declare function create(options?: CardOptions): HTMLElement | null;
declare function init(root?: ParentNode): number;
export declare const Card: {
    create: typeof create;
    render: typeof render;
    init: typeof init;
};
export {};
