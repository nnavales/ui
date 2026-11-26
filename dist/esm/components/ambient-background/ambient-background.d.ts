type UniformValue = number | number[];
type Uniforms = Record<string, UniformValue>;
type ShaderController = {
    canvas: HTMLCanvasElement;
    draw(sec: number): void;
    setMotion(): void;
    destroy(): void;
};
type GridController = {
    drawGrid(): void;
    destroy(): void;
};
type AmbientHost = HTMLElement & {
    _ambientBackground?: AmbientState | null;
};
type AmbientState = {
    element: AmbientHost;
    shader: ShaderController | null;
    grid: GridController | null;
    ready: Promise<boolean>;
    readyResolve: ((value: boolean) => void) | undefined;
    motionQuery: MediaQueryList | null;
    motionListener: () => void;
    destroyed: boolean;
};
type AmbientComponent = {
    element: AmbientHost;
    ready: Promise<boolean>;
    canvas: HTMLCanvasElement | null;
    destroy(): void;
};
type Root = ParentNode & {
    matches?: (selector: string) => boolean;
};
declare function render(element: AmbientHost | null): AmbientComponent | null;
declare function create(): AmbientComponent | null;
declare function destroy(element: AmbientHost | null | undefined): void;
declare function setFullscreen(element: HTMLElement | null, active?: boolean): boolean;
declare function init(root?: Root): number;
export declare const AmbientBackground: {
    render: typeof render;
    create: typeof create;
    init: typeof init;
    destroy: typeof destroy;
    fullscreen: typeof setFullscreen;
    shader: {
        vertex: string;
        fragment: string;
    };
    uniforms: Uniforms;
    loops: {
        L1: number[];
        L2: number[];
        PHI3: number;
        SPEED: number;
        R: number;
    };
};
export {};
