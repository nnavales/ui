(() => {
    function init(root = document) {
        root.querySelectorAll(".slider").forEach((slider) => {
            if (slider.dataset.sliderReady) return;
            slider.dataset.sliderReady = "true";

            const min = Number(slider.dataset.min ?? 0);
            const max = Number(slider.dataset.max ?? 100);
            const vertical = slider.dataset.orientation === "vertical";
            const disabled = slider.hasAttribute("data-disabled");
            const controlled = slider.hasAttribute("data-controlled");

            let values = (slider.dataset.values ?? "0").split(",").map(Number);
            if (!values.length || values.some(Number.isNaN)) values = [min];

            const track = document.createElement("div");
            track.className = "slider-track";
            const fill = document.createElement("div");
            fill.className = "slider-fill";
            slider.append(track, fill);

            const thumbs = values.map((_, index) => {
                const thumb = document.createElement("button");
                thumb.type = "button";
                thumb.className = "slider-thumb";
                thumb.setAttribute("role", "slider");
                thumb.setAttribute("aria-valuemin", String(min));
                thumb.setAttribute("aria-valuemax", String(max));
                thumb.setAttribute("aria-orientation", vertical ? "vertical" : "horizontal");
                thumb.setAttribute("aria-disabled", String(disabled));
                thumb.dataset.index = String(index);
                slider.appendChild(thumb);
                return thumb;
            });

            const metrics = () => {
                const rect = slider.getBoundingClientRect();
                const size = vertical ? rect.height : rect.width;
                const inset = 7;
                const usable = Math.max(1, size - inset * 2);
                return { rect, usable };
            };

            const render = () => {
                const { usable } = metrics();
                const span = max - min || 1;
                const positions = values.map((value) => {
                    const ratio = (value - min) / span;
                    return 7 + (vertical ? 1 - ratio : ratio) * usable;
                });
                const minEdge = vertical ? 7 + usable : 7;
                const start = positions.length > 1 ? Math.min(...positions) : Math.min(minEdge, positions[0]);
                const end = positions.length > 1 ? Math.max(...positions) : Math.max(minEdge, positions[0]);

                thumbs.forEach((thumb, index) => {
                    thumb.style.insetBlockStart = vertical ? `${positions[index]}px` : "50%";
                    thumb.style.insetInlineStart = vertical ? "50%" : `${positions[index]}px`;
                    thumb.setAttribute("aria-valuenow", String(values[index]));
                });

                if (vertical) {
                    fill.style.insetBlockStart = `${start}px`;
                    fill.style.height = `${end - start}px`;
                    fill.style.insetInlineStart = "50%";
                    fill.style.width = "4px";
                    fill.style.transform = "translateX(-50%)";
                } else {
                    fill.style.insetBlockStart = "50%";
                    fill.style.height = "4px";
                    fill.style.insetInlineStart = `${start}px`;
                    fill.style.width = `${end - start}px`;
                    fill.style.transform = "translateY(-50%)";
                }
            };

            const emit = () => {
                slider.dispatchEvent(
                    new CustomEvent("sliderchange", {
                        detail: { values: [...values] },
                        bubbles: true,
                    })
                );
            };

            const withIndex = (index, value) => {
                const next = [...values];
                const lower = index > 0 ? next[index - 1] : min;
                const upper = index < next.length - 1 ? next[index + 1] : max;
                next[index] = Math.min(upper, Math.max(lower, value));
                return next;
            };

            const propose = (index, value) => {
                const next = withIndex(index, value);
                if (!controlled) {
                    values = next;
                    render();
                }
                slider.dispatchEvent(
                    new CustomEvent("sliderchange", { detail: { values: next }, bubbles: true })
                );
            };

            const valueFromPointer = (event) => {
                const { rect, usable } = metrics();
                const raw = vertical
                    ? (rect.bottom - event.clientY - 7) / usable
                    : (event.clientX - rect.left - 7) / usable;
                return min + Math.max(0, Math.min(1, raw)) * (max - min);
            };

            let lastTie = -1;

            slider.addEventListener("pointerdown", (event) => {
                if (disabled) return;

                const pointerValue = valueFromPointer(event);
                const pointerValueAtStart = pointerValue;
                let nearest = 0;
                let best = Infinity;
                const ties = [];

                values.forEach((value, index) => {
                    const distance = Math.abs(value - pointerValue);
                    if (distance < best - 0.5) {
                        best = distance;
                        nearest = index;
                        ties.length = 0;
                        ties.push(index);
                    } else if (Math.abs(distance - best) <= 0.5) {
                        ties.push(index);
                    }
                });

                if (ties.length > 1) {
                    nearest = ties[(ties.indexOf(lastTie) + 1) % ties.length];
                    lastTie = nearest;
                }

                const tiedAtStart = ties.length > 1 ? [...ties] : [];
                let resolved = tiedAtStart.length < 2;
                let active = nearest;

                thumbs[active].focus();
                slider.setPointerCapture(event.pointerId);
                event.preventDefault();

                const onMove = (pointerEvent) => {
                    const pointerValue = valueFromPointer(pointerEvent);

                    if (!resolved) {
                        const direction = pointerValue - pointerValueAtStart;
                        if (Math.abs(direction) > 0.5) {
                            active = direction > 0
                                ? tiedAtStart[tiedAtStart.length - 1]
                                : tiedAtStart[0];
                            resolved = true;
                            thumbs[active].focus();
                        }
                    }

                    propose(active, pointerValue);
                };
                const onUp = () => {
                    slider.removeEventListener("pointermove", onMove);
                    slider.removeEventListener("pointerup", onUp);
                };

                slider.addEventListener("pointermove", onMove);
                slider.addEventListener("pointerup", onUp);
            });

            thumbs.forEach((thumb, index) => {
                thumb.addEventListener("keydown", (event) => {
                    if (disabled) return;
                    const step = (max - min) / 100;
                    const keys = {
                        ArrowRight: step,
                        ArrowUp: step,
                        ArrowLeft: -step,
                        ArrowDown: -step,
                    };
                    const delta = keys[event.key];
                    if (delta === undefined) return;
                    event.preventDefault();
                    propose(index, values[index] + delta);
                });
            });

            slider.getValues = () => [...values];
            slider.setValues = (next) => {
                const normalized = next.map((value) => Math.min(max, Math.max(min, value)));
                const changed =
                    normalized.length !== values.length ||
                    normalized.some((value, index) => value !== values[index]);

                values = normalized;
                render();
                if (changed) emit();
            };

            render();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
