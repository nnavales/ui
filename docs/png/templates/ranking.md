# ranking

Ranked list, big numbers

- **Template id:** `ranking`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/ranking.json`

## Scaffold

```bash
ui png create ranking --out ranking.json
```

## Export

```bash
ui png --data ranking.json --out ranking.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | ranking | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título del ranking | Main title. |
| `subtitle` | string | EDIT: la unidad de medida, en una línea. | Supporting title/description. |
| `rows` | array | [5 items] | Rows/items (template-specific objects). |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "ranking",
  "kicker": "EDIT: sección",
  "title": "EDIT: título del ranking",
  "subtitle": "EDIT: la unidad de medida, en una línea.",
  "rows": [
    {
      "name": "EDIT: primero",
      "value": "EDIT: 100"
    },
    {
      "name": "EDIT: segundo",
      "value": "EDIT: 78"
    },
    {
      "name": "EDIT: tercero",
      "value": "EDIT: 61"
    },
    {
      "name": "EDIT: cuarto",
      "value": "EDIT: 47"
    },
    {
      "name": "EDIT: quinto",
      "value": "EDIT: 32"
    }
  ],
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

