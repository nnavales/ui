type DropdownMenuElement = HTMLElement & {
    dataset: DOMStringMap & {
        dropdownReady?: string;
    };
};
type DropdownMenuAPI = {
    init(root?: ParentNode): void;
    destroy(host?: DropdownMenuElement): void;
};
export declare const DropdownMenu: DropdownMenuAPI;
export {};
