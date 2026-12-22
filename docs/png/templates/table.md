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

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | table |
| `kicker` | string | EDIT: sección |
| `title` | string | EDIT: título de la comparativa |
| `subtitle` | string | EDIT: la conclusión en una línea, opcional. |
| `headers` | array | [3 items] |
| `rows` | array | [4 items] |
| `note` | string | EDIT: nota al pie de la tabla, si hace falta. |
| `footer` | array | [2 items] |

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

