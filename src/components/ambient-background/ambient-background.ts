/* Ambient background: shader y cuadrícula montados dentro del host para
 soportar varias instancias. Los colores del shader se leen de los tokens
 del tema en cada render; las fases y la velocidad son propias del efecto. */

 import { createComponent } from "../../internal/component.js";
 import { resolveToken } from "../../internal/environments.js";
 import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";

 type UniformValue = number | number[];
 type Uniforms = Record<string, UniformValue>;

 type ShaderController = {
 canvas: HTMLCanvasElement;
 draw(sec: number): void;
 setMotion(): void;
 setAccent(color: Rgba): void;
 destroy(): void;
 };

 type Rgba = [number, number, number, number];

 type GridController = {
 drawGrid(): void;
 destroy(): void;
 };

 export type AmbientHost = HTMLElement;

 export type AmbientBackgroundOptions = {
 accent?: string;
 className?: string;
 };


 export type AmbientComponent = {
 element: AmbientHost;
 ready: Promise<boolean>;
 canvas: HTMLCanvasElement | null;
 setAccent(hex: string | null): boolean;
 destroy(): void;
 };

 type Root = ParentNode & { matches?: (selector: string) => boolean };

 /* ================= Shader (GLSL literal del sitio original) ================= */
 const VERT = `#version 300 es
in vec4 a_position;
void main() { gl_Position = a_position; }`;

 const FRAG = `#version 300 es
precision mediump float;

uniform vec2 u_loop1, u_loop2, u_loop3, u_loop4;
uniform float u_pixelRatio;
uniform vec2 u_resolution;
uniform float u_scale;
uniform float u_rotation;
uniform vec4 u_color1;
uniform vec4 u_color2;
uniform vec4 u_color3;
uniform vec4 u_color4;
uniform vec4 u_color5;
uniform vec4 u_color6;
uniform float u_colorCount;
uniform float u_grain;
uniform float u_proportion;
uniform float u_softness;
uniform float u_shape;
uniform float u_shapeScale;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_swirlIterations;
uniform vec2 u_offset;

out vec4 fragColor;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

vec2 rotate(vec2 uv, float th) {
 return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float random(vec2 st) {
 return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 st) {
 vec2 i = floor(st);
 vec2 f = fract(st);
 float a = random(i);
 float b = random(i + vec2(1.0, 0.0));
 float c = random(i + vec2(0.0, 1.0));
 float d = random(i + vec2(1.0, 1.0));
 vec2 u = f * f * (3.0 - 2.0 * f);
 float x1 = mix(a, b, u.x);
 float x2 = mix(c, d, u.x);
 return mix(x1, x2, u.y);
}

vec3 blend_multi(float mixer, float softness) {
 float edge = 1.0 - softness;
 vec3 col = u_color1.rgb;
 if (u_colorCount > 1.5) {
 float r1 = smoothstep(0.0 + 0.35 * edge, 0.7 - 0.35 * edge, mixer);
 col = mix(col, u_color2.rgb, r1);
 }
 if (u_colorCount > 2.5) {
 float r2 = smoothstep(0.3 + 0.35 * edge, 1.0 - 0.35 * edge, mixer);
 col = mix(col, u_color3.rgb, r2);
 }
 if (u_colorCount > 3.5) {
 col = mix(col, u_color4.rgb, smoothstep(0.4, 0.75, mixer));
 }
 if (u_colorCount > 4.5) {
 col = mix(col, u_color5.rgb, smoothstep(0.55, 0.85, mixer));
 }
 if (u_colorCount > 5.5) {
 col = mix(col, u_color6.rgb, smoothstep(0.7, 0.95, mixer));
 }
 return col;
}

void main() {
 vec2 uv = gl_FragCoord.xy / u_resolution.xy;
 float noise_scale = .0005 + .006 * u_scale;
 uv -= .5;
 uv *= (noise_scale * u_resolution);
 uv = rotate(uv, u_rotation * .5 * PI);
 uv /= u_pixelRatio;
 uv += .5;
 uv += u_offset;

 float n1 = noise(uv + u_loop1);
 float n2 = noise(uv * 2. - u_loop2);
 float angle = n1 * TWO_PI;
 uv.x += 4. * u_distortion * n2 * cos(angle);
 uv.y += 4. * u_distortion * n2 * sin(angle);

 float iterations_number = ceil(clamp(u_swirlIterations, 1., 30.));
 for (float i = 1.; i <= 30.0; i++) {
 if (i > iterations_number) break;
 uv.x += clamp(u_swirl, 0., 2.) / i * (u_loop3.y * cos(i * 1.5 * uv.y) - u_loop3.x * sin(i * 1.5 * uv.y));
 uv.y += clamp(u_swirl, 0., 2.) / i * (u_loop3.y * cos(i * uv.x) - u_loop3.x * sin(i * uv.x));
 }

 float proportion = clamp(u_proportion, 0., 1.);
 float shape = 0.;
 float mixer = 0.;
 if (u_shape < .5) {
 vec2 checks_shape_uv = uv * (.5 + 3.5 * u_shapeScale);
 shape = .5 + .5 * sin(checks_shape_uv.x) * cos(checks_shape_uv.y);
 mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
 } else if (u_shape < 1.5) {
 vec2 stripes_shape_uv = uv * (.25 + 3. * u_shapeScale);
 float f = fract(stripes_shape_uv.y);
 shape = smoothstep(.0, .55, f) * smoothstep(1., .45, f);
 mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
 } else {
 float sh = 1. - uv.y;
 sh -= .5;
 sh /= (noise_scale * u_resolution.y);
 sh += .5;
 float shape_scaling = .2 * (1. - u_shapeScale);
 shape = smoothstep(.45 - shape_scaling, .55 + shape_scaling, sh + .3 * (proportion - .5));
 mixer = shape;
 }

 vec3 col = blend_multi(mixer, clamp(u_softness, 0., 1.));
 fragColor = vec4(col, 1.0);

 if (u_grain > 0.0) {
 float g = random(gl_FragCoord.xy + u_loop3 * 100.0);
 fragColor.rgb += (g - 0.5) * u_grain;
 }
}`;

 /* Convert a color token to the normalized RGB the shader expects. */
 const tokenRgb = (name: string): [number, number, number, number] => {
 const value = resolveToken(name, "color");
 const channels = value.match(/\d+(?:\.\d+)?/g);
 if (!channels || channels.length < 3) return [1, 1, 1, 1];
 return [Number(channels[0]) / 255, Number(channels[1]) / 255, Number(channels[2]) / 255, 1];
 };

 /* Parse #rgb, #rgba, #rrggbb or #rrggbbaa into normalized RGBA. */
 const parseHex = (hex: string): Rgba | null => {
 const raw = hex.trim().replace(/^#/, "");
 if (!/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(raw)) return null;
 const parts = raw.length <= 4
 ? raw.split("").map((c) => c + c)
 : raw.match(/.{2}/g) ?? [];
 const [r, g, b, a = "ff"] = parts;
 return [parseInt(r, 16) / 255, parseInt(g, 16) / 255, parseInt(b, 16) / 255, parseInt(a, 16) / 255];
 };

 /* Accent comes from data-accent: a var(--accent-*) token or a hex color,
    otherwise the theme token. */
 const accentOf = (element: HTMLElement): Rgba => {
 const raw = element.dataset.accent?.trim();
 const token = raw?.match(/^var\(\s*(--[\w-]+)\s*\)$/);
 if (token) return tokenRgb(token[1]);
 const custom = raw ? parseHex(raw) : null;
 return custom ?? tokenRgb("--accent-blue");
 };

 /* ================= Uniforms capturados del sitio ================= */
 const U: Uniforms = {
 u_grain: 0,
 u_distortion: 0.2,
 u_rotation: -0.0555555559694767,
 u_offset: [0, 0.65],
 u_colorCount: 3,
 u_swirl: 0.24,
 u_shapeScale: 0.1,
 u_softness: 1,
 u_proportion: 0.5,
 u_scale: 0.5,
 u_shape: 0, // 0 = checks
 u_swirlIterations: 8,
 // Replaced from theme tokens by render() before the shader is mounted.
 u_color1: [1, 1, 1, 1],
 u_color2: [1, 1, 1, 1],
 u_color3: [1, 1, 1, 1],
 u_color4: [0, 0, 0, 1],
 u_color5: [0, 0, 0, 1],
 u_color6: [0, 0, 0, 1],
 };

 /* Fase inicial capturada (el frame en t=0 coincide con tu captura) */
 const L1 = [0.5018723, 8.7957001];
 const L2 = [1.0738161, 8.8803482];
 const PHI3 = Math.atan2(0.492730975, 0.870181679);
 const SPEED = 0.35; // rad/s. Sube/baja para acelerar o frenar la animación
 const R = 0.6; // radio del recorrido del ruido (aproximado)

 const reduced = (): boolean => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* ================= Shader ================= */
 function mountShader(host: HTMLElement): ShaderController | null {
 const canvas = host.querySelector<HTMLCanvasElement>('canvas');
 if (!canvas) return null;
 // preserveDrawingBuffer: print/PDF rasterizers read the last frame
 // after compositing; without it the shader vanishes on paper.
 const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
 if (!gl) { console.warn('WebGL2 no disponible: se muestra el degradado CSS.'); return null; }

 const compile = (type: number, src: string): WebGLShader => {
 const s = gl.createShader(type);
 if (!s) throw new Error('No se pudo crear el shader');
 gl.shaderSource(s, src); gl.compileShader(s);
 if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
 return s;
 };
 const prog = gl.createProgram();
 if (!prog) throw new Error('No se pudo crear el programa WebGL');
 gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
 gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
 gl.linkProgram(prog);
 gl.useProgram(prog);

 const buf = gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER, buf);
 gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
 const loc = gl.getAttribLocation(prog, 'a_position');
 gl.enableVertexAttribArray(loc);
 gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

 const L: Record<string, WebGLUniformLocation | null> = {};
 const uni = (n: string): WebGLUniformLocation | null => (L[n] ??= gl.getUniformLocation(prog, n));
 const set = (n: string, v: UniformValue): void => {
 const l = uni(n);
 if (!l) return;
 if (typeof v === 'number') gl.uniform1f(l, v);
 else if (v.length === 2) gl.uniform2fv(l, v);
 else gl.uniform4fv(l, v);
 };
 for (const k in U) set(k, U[k]);
 const applyColors = (): void => {
 set('u_color1', accentOf(host));
 set('u_color2', tokenRgb('--surface'));
 set('u_color3', tokenRgb('--bg'));
 };

 const resize = (): void => {
 const dpr = Math.min(devicePixelRatio || 1, 2);
 canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
 canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
 gl.viewport(0, 0, canvas.width, canvas.height);
 set('u_resolution', [canvas.width, canvas.height]);
 set('u_pixelRatio', dpr);
 };

 const draw = (sec: number): void => {
 const t = sec * SPEED;
 set('u_loop1', [L1[0] + R * (Math.cos(t) - 1), L1[1] + R * Math.sin(t)]);
 set('u_loop2', [L2[0] + R * (Math.cos(t) - 1), L2[1] + R * Math.sin(t)]);
 set('u_loop3', [Math.sin(PHI3 + t), Math.cos(PHI3 + t)]);
 gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
 };

 let raf = 0;
 const loop = (ms: number): void => { draw(ms / 1000); raf = requestAnimationFrame(loop); };
 const start = (): void => { if (!raf && !reduced()) raf = requestAnimationFrame(loop); };
 const stop = (): void => { cancelAnimationFrame(raf); raf = 0; };

 const observer = new ResizeObserver(() => { resize(); if (reduced() || !raf) draw(0); });
 observer.observe(canvas);
 const onVisibility = (): void => { if (document.hidden) stop(); else start(); };
 document.addEventListener('visibilitychange', onVisibility);
 resize();
 draw(0);
 start();

 // Redraw the shader colors when the theme changes, like the grid.
 let themeObserver: MutationObserver | null = null;
 if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
 themeObserver = new MutationObserver(() => { applyColors(); if (reduced() || !raf) draw(0); });
 themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-mode', 'style'] });
 if (document.body) themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-mode', 'style'] });
 }

 return {
 canvas,
 draw,
 setMotion() { reduced() ? (stop(), draw(0)) : start(); },
 setAccent(color) {
 set('u_color1', color);
 if (reduced() || !raf) draw(0);
 },
 destroy() {
 stop();
 themeObserver?.disconnect();
 document.removeEventListener('visibilitychange', onVisibility);
 observer.disconnect();
 gl.deleteBuffer(buf);
 gl.deleteProgram(prog);
 },
 };
 }

 /* ================= Cuadrícula (canvas 2D) ================= */
 function mountGrid(host: HTMLElement): GridController {
 const canvases = host.querySelectorAll<HTMLCanvasElement>('canvas');
 const canvas = canvases[canvases.length - 1];
 const rawCtx = canvas.getContext('2d');
 if (!rawCtx) throw new Error('No se pudo obtener el contexto 2D');
 const ctx: CanvasRenderingContext2D = rawCtx;

 function drawGrid(): void {
 const dpr = Math.min(devicePixelRatio || 1, 2);
 const w = canvas.clientWidth, h = canvas.clientHeight;
 const n = 90;
 canvas.width = w * dpr; canvas.height = h * dpr;
 ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
 ctx.clearRect(0, 0, w, h);

 // Use theme token for grid color (muted-foreground) for better visibility in both themes
 const colorValue = resolveToken('--muted-foreground', 'color', host) || 'rgb(128, 128, 128)';
 const channels = colorValue.match(/\d+(?:\.\d+)?/g);
 const rgb = channels && channels.length >= 3 ? `${Number(channels[0])}, ${Number(channels[1])}, ${Number(channels[2])}` : '128, 128, 128';
 const lineOpacity = 0.16;
 const dotOpacity = 0.07;

 const cols = Math.ceil(w / n) + 1, rows = Math.ceil(h / n) + 1;
 const ox = (w - (cols - 1) * n) / 2, oy = (h - (rows - 1) * n) / 2;
 const pts: { x: number; y: number }[] = [];
 for (let r = 0; r < rows; r++)
 for (let c = 0; c < cols; c++) pts.push({ x: ox + c * n, y: oy + r * n });

 ctx.strokeStyle = `rgba(${rgb}, ${lineOpacity})`;
 ctx.lineWidth = 0.5;
 const seg = (a: { x: number; y: number }, b: { x: number; y: number }): void => {
 const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
 if (d <= 20) return;
 const ux = dx / d * 10, uy = dy / d * 10;
 ctx.beginPath(); ctx.moveTo(a.x + ux, a.y + uy); ctx.lineTo(b.x - ux, b.y - uy); ctx.stroke();
 };
 for (let r = 0; r < rows; r++)
 for (let c = 0; c < cols - 1; c++) seg(pts[r * cols + c], pts[r * cols + c + 1]);
 for (let c = 0; c < cols; c++)
 for (let r = 0; r < rows - 1; r++) seg(pts[r * cols + c], pts[(r + 1) * cols + c]);

 ctx.fillStyle = `rgba(${rgb}, ${dotOpacity})`;
 for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
 }
 const onResize = (): void => drawGrid();
 window.addEventListener('resize', onResize);
 drawGrid();
 // Ensure grid draws after layout settles (initial mount can have 0 size).
 let raf = 0;
 const scheduleDraw = (): void => {
 if (raf) cancelAnimationFrame(raf);
 raf = requestAnimationFrame(() => { raf = 0; drawGrid(); });
 };
 scheduleDraw();
 let sizeObserver: ResizeObserver | null = null;
 if (typeof ResizeObserver !== 'undefined') {
 sizeObserver = new ResizeObserver(() => drawGrid());
 sizeObserver.observe(canvas);
 }
 // Redraw grid when theme changes
 let themeObserver: MutationObserver | null = null;
 if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
 themeObserver = new MutationObserver(() => drawGrid());
 themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-mode', 'style'] });
 if (document.body) themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-mode', 'style'] });
 }
 return {
 drawGrid,
 destroy() {
 window.removeEventListener('resize', onResize);
 if (raf) cancelAnimationFrame(raf);
 if (sizeObserver) sizeObserver.disconnect();
 if (themeObserver) themeObserver.disconnect();
 },
 };
 }

 /* ================= Adapter mínimo como componente ================= */
const SELECTOR = '.hero';

const component = createComponent<AmbientHost, AmbientComponent>(SELECTOR, (element) => {
 U.u_color1 = accentOf(element);
 U.u_color2 = tokenRgb('--surface');
 U.u_color3 = tokenRgb('--bg');

 if (!element.classList.contains('hero')) element.classList.add('hero');
 element.classList.add('ambient-background');
 const lang = resolveLocale(element).language;
 element.setAttribute('aria-label', t('ambient.label', lang));

 let layers = element.querySelectorAll(':scope > .layer');
 if (!layers.length) {
 const shaderLayer = document.createElement('div');
 shaderLayer.className = 'layer layer-shader';
 shaderLayer.innerHTML = '<canvas aria-hidden="true"></canvas>';
 const gridLayer = document.createElement('div');
 gridLayer.className = 'layer layer-grid';
 gridLayer.innerHTML = '<canvas aria-hidden="true"></canvas>';
 element.prepend(gridLayer);
 element.prepend(shaderLayer);
 layers = element.querySelectorAll(':scope > .layer');
 }

 const shaderCanvas = layers[0].querySelector<HTMLCanvasElement>('canvas');
 if (!shaderCanvas) throw new Error('No se encontró el canvas del shader');
 shaderCanvas.setAttribute('aria-hidden', 'true');
 if (layers[1]) {
 const gridCanvas = layers[1].querySelector<HTMLCanvasElement>('canvas') || document.createElement('canvas');
 if (!gridCanvas.parentNode) layers[1].appendChild(gridCanvas);
 gridCanvas.setAttribute('aria-hidden', 'true');
 }

 let resolveReady: ((value: boolean) => void) | undefined;
 const ready = new Promise<boolean>((resolve) => { resolveReady = resolve; });
 const state: {
 shader: ShaderController | null;
 grid: GridController | null;
 motionQuery: MediaQueryList | null;
 } = {
 shader: mountShader(element),
 grid: layers[1] ? mountGrid(element) : null,
 motionQuery: null,
 };
 const motionListener = (): void => { state.shader && state.shader.setMotion(); };

 if (window.matchMedia) {
 state.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
 state.motionQuery.addEventListener?.('change', motionListener);
 }
 resolveReady?.(Boolean(state.shader));

 let destroyed = false;
 const controller: AmbientComponent = {
 element,
 ready,
 get canvas() { return state.shader ? state.shader.canvas : null; },
 setAccent(hex: string | null): boolean {
 if (hex === null) {
 element.removeAttribute('data-accent');
 state.shader?.setAccent(tokenRgb('--accent-blue'));
 return true;
 }
 const color = parseHex(hex);
 if (!color) return false;
 element.setAttribute('data-accent', hex);
 state.shader?.setAccent(color);
 return true;
 },
 destroy() {
 if (destroyed) return;
 destroyed = true;
 if (state.shader) state.shader.destroy();
 if (state.grid) state.grid.destroy();
 if (state.motionQuery) state.motionQuery.removeEventListener?.('change', motionListener);
 resolveReady?.(false);
 },
 };
 return controller;
});

function render(element: AmbientHost | null, options: AmbientBackgroundOptions = {}): AmbientHost | null {
 if (!element) return null;
 element.classList.add("hero");
 if (options.className) {
 options.className.split(/\s+/).filter(Boolean).forEach((name) => element.classList.add(name));
 }
 if (options.accent) element.setAttribute("data-accent", options.accent);
 if (!element.querySelector(":scope > .layer")) {
 const shaderLayer = document.createElement('div');
 shaderLayer.className = 'layer layer-shader';
 shaderLayer.innerHTML = '<canvas aria-hidden="true"></canvas>';
 const gridLayer = document.createElement('div');
 gridLayer.className = 'layer layer-grid';
 gridLayer.innerHTML = '<canvas aria-hidden="true"></canvas>';
 element.prepend(gridLayer);
 element.prepend(shaderLayer);
 }
 return element;
}

function create(options: AmbientBackgroundOptions = {}): AmbientHost {
 const element = document.createElement("section");
 render(element, options);
 return element;
}

function mount(container: HTMLElement | null, options: AmbientBackgroundOptions = {}): AmbientComponent | null {
 if (!container) return null;
 const element = create(options);
 container.appendChild(element);
 return init(element)[0] ?? null;
}

function destroy(root: ParentNode = document): void {
  component.destroy(root);
}

function of(element: Element | null | undefined): AmbientComponent | undefined {
  return component.of(element);
}

/* Change the accent of an existing host, or set it for the next init. */
function setAccent(element: Element | null | undefined, hex: string | null): boolean {
  const host = element instanceof HTMLElement ? element : null;
  if (!host) return false;
  const controller = component.of(host);
  if (controller) return controller.setAccent(hex);
  if (hex === null) {
    host.removeAttribute('data-accent');
    return true;
  }
  if (!parseHex(hex)) return false;
  host.setAttribute('data-accent', hex);
  return true;
}

function init(root: Root = document): AmbientComponent[] {
  return component.init(root);
}

export const AmbientBackground = {
  create,
  mount,
  init,
  of,
  destroy,
  setAccent,
};
