# Cómo trabajar por componente

Acuerdo de trabajo para cuando pidamos cambios componente por componente.

## Entrada mínima

```
Componente: <nombre>
Cambio:     <qué modificar>
Criterio:   <cómo verificar que quedó bien>
```

Sin criterio, hay que inferir qué significa "bien" y eso es lo que más tiempo consume.

## Bucle por componente

1. **Leer** CSS + TS + story del componente y declarar su contrato actual: atributos `data-*`, eventos que emite, API pública.
2. **Decir el contrato antes de tocar** (2–3 líneas). Si algo no cierra, corregir el rumbo antes de escribir código.
3. **Cambiar solo ese componente.** No tocar `src/styles/`, `internal/` ni componentes vecinos salvo pedido explícito.
4. **Verificar en escalones:**
   - `npm run dev` con HMR para ver el cambio al instante (cero builds).
   - `npm run check` (0,5 s) — tokens y tipos.
   - `node ports/web/check.mjs --only=<grupo>` (~1–3 s) — el mismo barrido de estilos, sobre menos DOM.
   - `npm run build` y `npm run export` solo cuando el cambio es visual o hace falta artefacto.
5. **No commitear** salvo pedido explícito. Si se pide, un commit por componente: `component(<nombre>): <cambio>`.

## Orden de trabajo: impacto, no dificultad

Lo que más consumen los demás va primero; la dificultad solo desempata dentro de un nivel. El orden vivo está en `ports/web/groups.js`:

| Nivel | Grupo | Criterio |
|---|---|---|
| 0 | Introducción | Orientación |
| 1 | Base transversal | Lo usan casi todas las stories (Button, Icons, layout) |
| 2 | Primitivas compartidas | Otros controllers dependen de ellas (Select, Modal, Popover, Calendar) |
| 3 | Controles hoja | Nadie depende de ellas |
| 4 | Estructura y overlays | Posicionamiento, foco, teclado |
| 5 | Compuestos | Dependen de casi todo lo anterior |

Por encima de todos: `src/styles/` (tokens, temas, utilities). No está en el catálogo, pero es el cambio de mayor radio de impacto.

## Límites que se cumplen sin repetirlos

- No tocar tokens, temas ni utilities salvo cambio sistémico explícito.
- No "aprovechar" para refactorizar el componente vecino.
- No cambiar nombres de eventos ni atributos públicos: rompe stories y consumidores.
- Ningún componente lee el estado privado de otro; las composiciones pasan por API pública.
- El barrido completo de estilos se corre antes de un commit, no en cada cambio.

## Filtros del catálogo

- `?only=<grupo>` o `?only=<componente>` en la URL del catálogo.
- `node ports/web/check.mjs --only=<grupo|componente>` para verificar solo ese alcance.
