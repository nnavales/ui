interface SliderController {
    getValues(): number[];
    setValues(next: unknown): void;
}

type SliderElement = HTMLElement & SliderController & {
    dataset: DOMStringMap & { sliderReady?: string };
};

type SliderAPI = {
    init(root?: ParentNode): void;
};

interface SliderMetrics {
    rect: DOMRect;
    usable: number;
}

interface PickResult {
    active: number;
    tied: number[];
}

(() => {
    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const THUMB_INSET = 7;
    const TIE_TOLERANCE = 0.5;
    const STEP_RATIO = 1 / 100;
    const PAGE_RATIO = 1 / 10;

    function init(root: ParentNode = document): void {
        findAll(root, ".slider").forEach((element) => {
            const slider = element as SliderElement;
            if (slider.dataset.sliderReady) return;
            slider.dataset.sliderReady = "true";

            const sliderStyle = getComputedStyle(slider);
            const thumbInset = parseFloat(sliderStyle.getPropertyValue("--slider-thumb-inset")) || THUMB_INSET;
            const trackSize = sliderStyle.getPropertyValue("--slider-track-size").trim() || "4px";

            const min = Number(slider.dataset.min ?? 0);
            const max = Number(slider.dataset.max ?? 100);
            const vertical = slider.dataset.orientation === "vertical";
            const disabled = slider.hasAttribute("data-disabled");
            const controlled = slider.hasAttribute("data-controlled");

            let values: number[] = (slider.dataset.values ?? "0")
                .split(",")
                .map((value: string): number => Number(value));
            if (!values.length || values.some((value: number): boolean => Number.isNaN(value))) values = [min];

            const track = document.createElement("div");
            track.className = "slider-track";
            const fill = document.createElement("div");
            fill.className = "slider-fill";
            slider.append(track, fill);

            const thumbs = values.map((_: number, index: number): HTMLButtonElement => {
                const thumb = document.createElement("button");
                thumb.type = "button";
                thumb.className = "slider-thumb";
                thumb.setAttribute("role", "slider");
                thumb.setAttribute("aria-valuemin", String(min));
                thumb.setAttribute("aria-valuemax", String(max));
                thumb.setAttribute("aria-orientation", vertical ? "vertical" : "horizontal");
                thumb.setAttribute("aria-disabled", String(disabled));
                const associated = slider.id && window.CSS && CSS.escape &&
                    document.querySelector(`label[for="${CSS.escape(slider.id)}"]`);
                const label = slider.dataset.label || slider.getAttribute("aria-label") ||
                    (associated && associated.textContent && associated.textContent.trim());
                if (label) {
                    const suffix = values.length > 1 ? ` ${index + 1} of ${values.length}` : "";
                    thumb.setAttribute("aria-label", `${label}${suffix}`);
                }
                thumb.dataset.index = String(index);
                slider.appendChild(thumb);
                return thumb;
            });

            const metrics = (): SliderMetrics => {
                const rect = slider.getBoundingClientRect();
                const size = vertical ? rect.height : rect.width;
                const usable = Math.max(1, size - thumbInset * 2);
                return { rect, usable };
            };

            const render = (cached: SliderMetrics = metrics()): void => {
                const { usable } = cached;
                const span = max - min || 1;
                const positions = values.map((value: number): number => {
                    const ratio = (value - min) / span;
                    return thumbInset + (vertical ? 1 - ratio : ratio) * usable;
                });
                const minEdge = vertical ? thumbInset + usable : thumbInset;
                const start = positions.length > 1 ? Math.min(...positions) : Math.min(minEdge, positions[0]);
                const end = positions.length > 1 ? Math.max(...positions) : Math.max(minEdge, positions[0]);

                thumbs.forEach((thumb: HTMLButtonElement, index: number): void => {
                    thumb.style.insetBlockStart = vertical ? `${positions[index]}px` : "50%";
                    thumb.style.insetInlineStart = vertical ? "50%" : `${positions[index]}px`;
                    thumb.setAttribute("aria-valuenow", String(values[index]));
                });

                if (vertical) {
                    fill.style.insetBlockStart = `${start}px`;
                    fill.style.height = `${end - start}px`;
                    fill.style.insetInlineStart = "50%";
                    fill.style.width = trackSize;
                    fill.style.transform = "translateX(-50%)";
                } else {
                    fill.style.insetBlockStart = "50%";
                    fill.style.height = trackSize;
                    fill.style.insetInlineStart = `${start}px`;
                    fill.style.width = `${end - start}px`;
                    fill.style.transform = "translateY(-50%)";
                }
            };

            const emit = (next: number[] = values): void => {
                slider.dispatchEvent(
                    new CustomEvent("sliderchange", {
                        detail: { values: [...next] },
                        bubbles: true,
                    })
                );
            };

            const withIndex = (index: number, value: number): number[] => {
                const next = [...values];
                const lower = index > 0 ? next[index - 1] : min;
                const upper = index < next.length - 1 ? next[index + 1] : max;
                next[index] = Math.min(upper, Math.max(lower, value));
                return next;
            };

            const propose = (index: number, value: number, cached?: SliderMetrics): void => {
                const next = withIndex(index, value);
                if (!controlled) {
                    values = next;
                    render(cached);
                }
                emit(next);
            };

            const valueFromPointer = (event: PointerEvent, cached: SliderMetrics): number => {
                const { rect, usable } = cached;
                const raw = vertical
                    ? (rect.bottom - event.clientY - thumbInset) / usable
                    : (event.clientX - rect.left - thumbInset) / usable;
                return min + Math.max(0, Math.min(1, raw)) * (max - min);
            };

            let lastTie = -1;

            // Resolve which thumb a pointer press belongs to. When two thumbs
            // overlap, alternate between them on successive presses and let the
            // first meaningful drag direction decide which one moves.
            const pickThumb = (pointerValue: number): PickResult => {
                let nearest = 0;
                let best = Infinity;
                const ties: number[] = [];

                values.forEach((value: number, index: number): void => {
                    const distance = Math.abs(value - pointerValue);
                    if (distance < best - TIE_TOLERANCE) {
                        best = distance;
                        nearest = index;
                        ties.length = 0;
                        ties.push(index);
                    } else if (Math.abs(distance - best) <= TIE_TOLERANCE) {
                        ties.push(index);
                    }
                });

                if (ties.length > 1) {
                    nearest = ties[(ties.indexOf(lastTie) + 1) % ties.length];
                    lastTie = nearest;
                }

                return { active: nearest, tied: ties.length > 1 ? [...ties] : [] };
            };

            slider.addEventListener("pointerdown", (event: PointerEvent): void => {
                if (disabled) return;

                const cached = metrics();
                const startValue = valueFromPointer(event, cached);
                const { active: picked, tied } = pickThumb(startValue);
                let thumbChosen = tied.length < 2;
                let active = picked;

                thumbs[active].focus();
                slider.setPointerCapture(event.pointerId);
                event.preventDefault();

                const onMove = (pointerEvent: PointerEvent): void => {
                    const pointerValue = valueFromPointer(pointerEvent, cached);

                    if (!thumbChosen) {
                        const direction = pointerValue - startValue;
                        if (Math.abs(direction) > TIE_TOLERANCE) {
                            active = direction > 0 ? tied[tied.length - 1] : tied[0];
                            thumbChosen = true;
                            thumbs[active].focus();
                        }
                    }

                    propose(active, pointerValue, cached);
                };
                const onUp = (event: PointerEvent): void => {
                    slider.removeEventListener("pointermove", onMove);
                    slider.removeEventListener("pointerup", onUp);
                    slider.removeEventListener("pointercancel", onUp);
                    if (event && slider.hasPointerCapture?.(event.pointerId)) {
                        slider.releasePointerCapture(event.pointerId);
                    }
                };

                slider.addEventListener("pointermove", onMove);
                slider.addEventListener("pointerup", onUp);
                slider.addEventListener("pointercancel", onUp);
            });

            const step = (max - min) * STEP_RATIO;
            const keys: Record<string, number | undefined> = {
                ArrowRight: step,
                ArrowUp: step,
                ArrowLeft: -step,
                ArrowDown: -step,
                PageUp: (max - min) * PAGE_RATIO,
                PageDown: -(max - min) * PAGE_RATIO,
            };

            thumbs.forEach((thumb: HTMLButtonElement, index: number): void => {
                thumb.addEventListener("keydown", (event: KeyboardEvent): void => {
                    if (disabled) return;
                    if (event.key === "Home" || event.key === "End") {
                        event.preventDefault();
                        const lower = index > 0 ? values[index - 1] : min;
                        const upper = index < values.length - 1 ? values[index + 1] : max;
                        propose(index, event.key === "Home" ? lower : upper);
                        return;
                    }
                    const delta = keys[event.key];
                    if (delta === undefined) return;
                    event.preventDefault();
                    propose(index, values[index] + delta);
                });
            });

            slider.getValues = (): number[] => [...values];
            slider.setValues = (next: unknown): void => {
                if (disabled) return;
                if (!Array.isArray(next) || !next.length) return;
                const normalized = (next as unknown[])
                    .map((value: unknown): number => {
                        const number = Number(value);
                        return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : min;
                    })
                    .sort((a: number, b: number): number => a - b);
                const changed =
                    normalized.length !== values.length ||
                    normalized.some((value: number, index: number): boolean => value !== values[index]);

                values = normalized;
                render();
                if (changed) emit();
            };

            render();
        });
    }

    (window as unknown as Window & { Slider: SliderAPI }).Slider = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
