# hemicycle

Parliament seat semicircle. Supports manual seat distribution via `rows` (rows sorted by size; each row spans full semicircle, spacing adjusts per row).

- **Template id:** `hemicycle`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/hemicycle.json`

## Scaffold

```bash
ui png create hemicycle --out hemicycle.json
```

## Export

```bash
ui png --data hemicycle.json --out hemicycle.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | hemicycle | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título del hemiciclo | Main title. |
| `subtitle` | string | EDIT: composición de la cámara, en una línea. | Supporting title/description. |
| `parties` | array | [5 items] | Hemicycle parties/items. |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "hemicycle",
  "kicker": "EDIT: sección",
  "title": "EDIT: título del hemiciclo",
  "subtitle": "EDIT: composición de la cámara, en una línea.",
  "parties": [
    {
      "name": "Partido A",
      "seats": 142,
      "color": "var(--accent-red)"
    },
    {
      "name": "Partido B",
      "seats": 98,
      "color": "var(--accent-sky)"
    },
    {
      "name": "Partido C",
      "seats": 61,
      "color": "var(--accent-yellow)"
    },
    {
      "name": "Partido D",
      "seats": 32,
      "color": "var(--accent-green)"
    },
    {
      "name": "Partido E",
      "seats": 17,
      "color": "var(--accent-rose)"
    }
  ],
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

