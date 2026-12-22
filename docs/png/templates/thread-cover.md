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

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | thread-cover | Template id (must match template name). |
| `pill` | string | EDIT: HILO | Pill/badge text. |
| `title` | string | EDIT: el título enorme de la portada va acá, en dos o tre... | Main title. |
| `support` | string | EDIT: la promesa del hilo en una línea: qué vas a ver al ... | Supporting text. |
| `handle` | string | EDIT: @tu-handle | Handle/account text. |
| `cta` | string | Deslizá → | Call to action text. |
| `ambient` | boolean | true | Ambient background config object (e.g. accent color). |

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

