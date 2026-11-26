import type { CardOptions, CardController } from "./chart-chrome.js";
import { open as openCard, close as closeCard, update as updateCard } from "./chart-chrome.js";
import { type ChartCatalog as RegistryCatalog } from "./catalog-registry.js";
type OptionPrimitive = string | number | boolean | null | undefined;
type OptionFn = (...args: unknown[]) => unknown;
type OptionValue = OptionPrimitive | OptionValue[] | OptionObject | OptionFn;
export interface OptionObject {
    [key: string]: OptionValue;
}
export interface ChartOption extends OptionObject {
    title?: OptionValue;
    tooltip?: OptionValue;
    legend?: OptionValue;
    series?: OptionValue;
    xAxis?: OptionValue;
    yAxis?: OptionValue;
    grid?: OptionValue;
}
export type ChartData = Record<string, unknown>;
type Tokens = Record<string, string>;
export type TokenOverrides = Record<string, string>;
export interface EChartsInstance {
    getOption(): ChartOption;
    setOption(option: ChartOption, notMerge?: boolean): void;
    dispatchAction(action: {
        type: string;
        name?: string;
    }): void;
    resize(): void;
    dispose(): void;
}
export interface ChartController {
    element: HTMLElement;
    chart: EChartsInstance;
    update(next: ChartOption): void;
    resize(): void;
    destroy(): void;
}
type MountOptions = CardOptions;
export type ChartCanvas = HTMLElement & {
    _chartSource?: ChartOption;
    _chart?: EChartsInstance | null;
    _chartDetachTimer?: ReturnType<typeof setTimeout> | null;
    _chartObserver?: ResizeObserver | null;
    _chartHost?: HTMLElement | null;
    _chartMountOptions?: MountOptions;
    _chartCardError?: unknown;
};
export declare const getScopedTokens: () => Tokens;
declare function refreshTokens(): Tokens;
declare function resolveColor(value: unknown): unknown;
declare function tooltipBase(): OptionObject;
declare function axisBase(): OptionObject;
declare function categoryAxis(data: OptionValue[] | null | undefined): OptionObject;
declare function valueAxis(max?: number | string | null): OptionObject;
declare function legend(names: OptionValue[] | null | undefined): OptionObject;
export declare const escapeHtml: (value: unknown) => string;
declare function tooltipRow(color: OptionValue, label: unknown, value: unknown): string;
declare function radius(): number;
declare function tooltipRows(rows: string[], header?: unknown): string;
declare function baseOption(): ChartOption;
declare function render(el: HTMLElement | null | undefined, option?: ChartOption | null): ChartController | null;
export declare function destroy(el: HTMLElement | null | undefined): void;
declare function validate(id: string | null | undefined, data: ChartData | null | undefined): string | null;
export declare function paintPreset(el: HTMLElement, id: string | null | undefined, data: ChartData | null | undefined, colors?: TokenOverrides | null, palette?: string[] | null): ChartController | null;
declare function mount(el: HTMLElement | null | undefined, options?: string | MountOptions | null, data?: ChartData | null, colors?: TokenOverrides | null): CardController | ChartController | null;
export declare const Chart: {
    render: typeof render;
    mount: typeof mount;
    destroy: typeof destroy;
    validate: typeof validate;
    refreshTokens: typeof refreshTokens;
    _paint: typeof paintPreset;
    open: typeof openCard;
    close: typeof closeCard;
    update: typeof updateCard;
    readonly catalog: RegistryCatalog;
    readonly tokens: Tokens;
    ui: {
        baseOption: typeof baseOption;
        tooltipBase: typeof tooltipBase;
        axisBase: typeof axisBase;
        categoryAxis: typeof categoryAxis;
        valueAxis: typeof valueAxis;
        legend: typeof legend;
        tooltipRow: typeof tooltipRow;
        tooltipRows: typeof tooltipRows;
        resolveColor: typeof resolveColor;
        radius: typeof radius;
        palette(): string[] | null;
        charts(count: number): string[];
    };
};
export type ChartApi = typeof Chart;
export declare const ChartCatalog: RegistryCatalog;
export {};
