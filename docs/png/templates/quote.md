# quote

Quote / testimony

- **Template id:** `quote`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/quote.json`

## Scaffold

```bash
ui png create quote --out quote.json
```

## Export

```bash
ui png --data quote.json --out quote.png
```

## Data fields

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | quote |
| `quote` | string | EDIT: la cita textual más importante va acá, en una o dos... |
| `name` | string | EDIT: Nombre Apellido |
| `role` | string | EDIT: cargo o rol · organización |
| `initials` | string | AB |
| `footer` | array | [2 items] |

## Example JSON

```json
{
  "template": "quote",
  "quote": "EDIT: la cita textual más importante va acá, en una o dos líneas bien legibles.",
  "name": "EDIT: Nombre Apellido",
  "role": "EDIT: cargo o rol · organización",
  "initials": "AB",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

