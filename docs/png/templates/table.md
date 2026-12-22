# table

Comparison table

- **Template id:** `table`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/table.json`

## Scaffold

```bash
ui png create table --out table.json
```

## Export

```bash
ui png --data table.json --out table.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | table | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título de la comparativa | Main title. |
| `subtitle` | string | EDIT: la conclusión en una línea, opcional. | Supporting title/description. |
| `headers` | array | [3 items] | Table header labels. |
| `rows` | array | [4 items] | Rows/items (template-specific objects). |
| `note` | string | EDIT: nota al pie de la tabla, si hace falta. | Small note/caption. |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "table",
  "kicker": "EDIT: sección",
  "title": "EDIT: título de la comparativa",
  "subtitle": "EDIT: la conclusión en una línea, opcional.",
  "headers": [
    "EDIT: criterio",
    "EDIT: opción A",
    "EDIT: opción B"
  ],
  "rows": [
    [
      "EDIT: primera fila",
      "✓ EDIT: dato",
      "—"
    ],
    [
      "EDIT: segunda fila",
      "EDIT: dato",
      "EDIT: dato"
    ],
    [
      "EDIT: tercera fila",
      "✕ EDIT: dato",
      "✓ EDIT: dato"
    ],
    [
      "EDIT: cuarta fila",
      "EDIT: dato",
      "EDIT: dato"
    ]
  ],
  "note": "EDIT: nota al pie de la tabla, si hace falta.",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

