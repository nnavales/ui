# timeline

Horizontal timeline

- **Template id:** `timeline`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/timeline.json`

## Scaffold

```bash
ui png create timeline --out timeline.json
```

## Export

```bash
ui png --data timeline.json --out timeline.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | timeline | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título de la línea de tiempo | Main title. |
| `items` | array | [4 items] | List of items. |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "timeline",
  "kicker": "EDIT: sección",
  "title": "EDIT: título de la línea de tiempo",
  "items": [
    {
      "date": "EDIT: 2020",
      "title": "EDIT: primer hito",
      "text": "EDIT: una línea de contexto sobre este momento.",
      "color": "var(--accent-red)"
    },
    {
      "date": "EDIT: 2022",
      "title": "EDIT: segundo hito",
      "text": "EDIT: una línea de contexto sobre este momento.",
      "color": "var(--accent-sky)"
    },
    {
      "date": "EDIT: 2024",
      "title": "EDIT: tercer hito",
      "text": "EDIT: una línea de contexto sobre este momento.",
      "color": "var(--accent-lilac)"
    },
    {
      "date": "EDIT: hoy",
      "title": "EDIT: cuarto hito",
      "text": "EDIT: una línea de contexto sobre este momento.",
      "color": "var(--accent-yellow)"
    }
  ],
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

