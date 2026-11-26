type IconRegistry = {
    checkCircle: string;
    infoCircle: string;
    alertTriangle: string;
    xCircle: string;
    x: string;
    chevronLeft: string;
    chevronRight: string;
    expand: string;
    copy: string;
    check: string;
    chevronDown: string;
    chevronUp: string;
    resize: string;
    checkSolid: string;
    radioDot: string;
    calendar: string;
    search: string;
};
type Hydrate = (root?: ParentNode) => void;
type Create = (name: string, className?: string) => HTMLElement;
export type IconsAPI = IconRegistry & {
    hydrate: Hydrate;
    create: Create;
};
export declare const Icons: IconsAPI;
export {};
