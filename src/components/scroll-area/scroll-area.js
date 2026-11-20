(() => {
    function init(root = document) {
        root.querySelectorAll(".scroll-area").forEach((area) => {
            if (area.dataset.scrollReady) return;
            area.dataset.scrollReady = "true";

            const horizontal = area.dataset.orientation === "horizontal";

            const viewport = document.createElement("div");
            viewport.className = "scroll-area-viewport";
            while (area.firstChild) viewport.appendChild(area.firstChild);
            area.appendChild(viewport);

            const bar = document.createElement("div");
            bar.className = "scroll-area-bar";
            const thumb = document.createElement("div");
            thumb.className = "scroll-area-thumb";
            bar.appendChild(thumb);
            area.appendChild(bar);

            let dragging = false;
            let dragOffset = 0;

            const size = () => (horizontal ? viewport.clientWidth : viewport.clientHeight);
            const total = () => (horizontal ? viewport.scrollWidth : viewport.scrollHeight);
            const trackSize = () => (horizontal ? bar.clientWidth : bar.clientHeight);
            const position = () => (horizontal ? viewport.scrollLeft : viewport.scrollTop);
            const setPosition = (value) => {
                if (horizontal) viewport.scrollLeft = value;
                else viewport.scrollTop = value;
            };

            const update = () => {
                const track = trackSize();
                const thumbSize = Math.max(24, total() > 0 ? (size() / total()) * track : track);
                const maxThumb = Math.max(0, track - thumbSize);
                const maxScroll = Math.max(0, total() - size());
                const pos = maxScroll > 0 ? (position() / maxScroll) * maxThumb : 0;

                if (horizontal) {
                    thumb.style.width = `${thumbSize}px`;
                    thumb.style.transform = `translateX(${pos}px)`;
                } else {
                    thumb.style.height = `${thumbSize}px`;
                    thumb.style.transform = `translateY(${pos}px)`;
                }
            };

            const goTo = (event) => {
                const rect = bar.getBoundingClientRect();
                const thumbSize = horizontal ? thumb.offsetWidth : thumb.offsetHeight;
                const pointer = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
                const max = Math.max(1, (horizontal ? rect.width : rect.height) - thumbSize);
                const ratio = Math.max(0, Math.min(1, (pointer - dragOffset) / max));
                setPosition(ratio * Math.max(0, total() - size()));
            };

            thumb.addEventListener("pointerdown", (event) => {
                dragging = true;
                const rect = thumb.getBoundingClientRect();
                dragOffset = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
                thumb.setPointerCapture(event.pointerId);
                event.preventDefault();
            });

            thumb.addEventListener("pointermove", (event) => {
                if (dragging) goTo(event);
            });

            const stop = () => {
                dragging = false;
            };
            thumb.addEventListener("pointerup", stop);
            thumb.addEventListener("pointercancel", stop);

            bar.addEventListener("pointerdown", (event) => {
                if (event.target === thumb) return;
                dragOffset = (horizontal ? thumb.offsetWidth : thumb.offsetHeight) / 2;
                goTo(event);
            });

            viewport.addEventListener("scroll", update, { passive: true });
            new ResizeObserver(update).observe(viewport);
            update();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
