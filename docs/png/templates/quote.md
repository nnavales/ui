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

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | quote | Template id (must match template name). |
| `quote` | string | EDIT: la cita textual más importante va acá, en una o dos... | Quote text. |
| `name` | string | EDIT: Nombre Apellido | Name/label. |
| `role` | string | EDIT: cargo o rol · organización | Role/subtitle. |
| `initials` | string | AB | Initials/avatar fallback. |
| `footer` | array | [2 items] | Footer/source text. |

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

