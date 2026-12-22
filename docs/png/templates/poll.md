# poll

Poll results bars

- **Template id:** `poll`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/poll.json`

## Scaffold

```bash
ui png create poll --out poll.json
```

## Export

```bash
ui png --data poll.json --out poll.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | poll | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: la pregunta de la encuesta | Main title. |
| `options` | array | [4 items] | Option/list items (template-specific objects). |
| `note` | string | EDIT: encuesta propia · n=1.200 · fecha | Small note/caption. |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "poll",
  "kicker": "EDIT: sección",
  "title": "EDIT: la pregunta de la encuesta",
  "options": [
    {
      "label": "EDIT: opción A",
      "pct": 42,
      "color": "var(--accent-red)"
    },
    {
      "label": "EDIT: opción B",
      "pct": 31,
      "color": "var(--accent-sky)"
    },
    {
      "label": "EDIT: opción C",
      "pct": 18,
      "color": "var(--accent-lilac)"
    },
    {
      "label": "EDIT: opción D",
      "pct": 9,
      "color": "var(--accent-yellow)"
    }
  ],
  "note": "EDIT: encuesta propia · n=1.200 · fecha",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

