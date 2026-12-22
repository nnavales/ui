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

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | poll |
| `kicker` | string | EDIT: sección |
| `title` | string | EDIT: la pregunta de la encuesta |
| `options` | array | [4 items] |
| `note` | string | EDIT: encuesta propia · n=1.200 · fecha |
| `footer` | array | [2 items] |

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

