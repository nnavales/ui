import type { ChartCanvas, EChartsInstance, TokenOverrides } from "./chart.js";
type ControlOption = {
    value: string | number;
    label?: string | number;
};
type Control = {
    id: string;
    label?: string;
    type?: string;
    value?: string | number | null;
    options?: ControlOption[];
};
type ControlChangeDetail = {
    control: string | undefined;
    value: string | number | undefined;
    source: HTMLElement;
    options: CardOptions;
};
export type CardOptions = {
    title?: string;
    description?: string;
    legend?: boolean;
    expand?: boolean;
    controls?: Control[];
    onControlChange?: (detail: ControlChangeDetail) => Partial<CardOptions> | void;
    preset?: string;
    data?: unknown;
    colors?: TokenOverrides | null;
    palette?: unknown;
    card?: boolean;
    header?: CardOptions | boolean | null;
    trigger?: HTMLElement | null;
};
export type CardController = {
    element: HTMLElement;
    canvas: ChartCanvas;
    chart: EChartsInstance | null | undefined;
    error: unknown;
    update(next: Partial<CardOptions>): void;
    resize(): void;
    open(): void;
    close(): void;
    destroy(): void;
};
export declare function renderCard(el: HTMLElement | null | undefined, options?: CardOptions): CardController | null;
export declare function open(options?: CardOptions): void;
export declare function update(patch: Partial<CardOptions> | undefined): void;
export declare function close(): void;
export {};
