export type CatalogPreset = {
    dataKeys?: string[] | null;
    render(el: HTMLElement, data: Record<string, unknown>): unknown;
    [key: string]: unknown;
};
export type ChartCatalog = Record<string, CatalogPreset | undefined>;
export declare const catalog: ChartCatalog;
