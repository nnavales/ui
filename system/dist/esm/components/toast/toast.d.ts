type ToastTarget = string | Element;
type ActionProps = {
    children?: string;
    onClick?: () => void;
};
type ToastOptions = {
    type?: string;
    duration?: number | null;
    title?: string;
    description?: string;
    actionProps?: ActionProps;
};
type PromiseToastOptions = ToastOptions & {
    success?: ToastOptions;
    error?: ToastOptions;
};
type ToastAPI = {
    add: (options?: ToastOptions) => string;
    close: (id: ToastTarget) => void;
    promise: <T>(promise: PromiseLike<T> | null | undefined, options?: PromiseToastOptions) => PromiseLike<T>;
    update: (id: ToastTarget, options: ToastOptions) => void;
};
export declare const Toast: ToastAPI;
export {};
