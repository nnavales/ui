# thread-cover

Thread cover headline

- **Template id:** `thread-cover`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/thread-cover.json`
- **Note:** Thread cover with ambient background.

## Scaffold

```bash
ui png create thread-cover --out thread-cover.json
```

## Export

```bash
ui png --data thread-cover.json --out thread-cover.png
```

## Data fields

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | thread-cover |
| `pill` | string | EDIT: HILO |
| `title` | string | EDIT: el título enorme de la portada va acá, en dos o tre... |
| `support` | string | EDIT: la promesa del hilo en una línea: qué vas a ver al ... |
| `handle` | string | EDIT: @tu-handle |
| `cta` | string | Deslizá → |
| `ambient` | boolean | true |

## Example JSON

```json
{
  "template": "thread-cover",
  "pill": "EDIT: HILO",
  "title": "EDIT: el título enorme de la portada va acá, en dos o tres líneas",
  "support": "EDIT: la promesa del hilo en una línea: qué vas a ver al deslizar.",
  "handle": "EDIT: @tu-handle",
  "cta": "Deslizá →",
  "ambient": true
}
```

