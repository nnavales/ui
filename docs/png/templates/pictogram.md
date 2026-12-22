# pictogram

People pictogram / unit chart

- **Template id:** `pictogram`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/pictogram.json`

## Scaffold

```bash
ui png create pictogram --out pictogram.json
```

## Export

```bash
ui png --data pictogram.json --out pictogram.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | pictogram | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título del pictograma | Main title. |
| `fraction` | string | EDIT: 1 de cada 4 | Fraction label/value. |
| `note` | string | EDIT: cada figura representa una de cada 48 personas rele... | Small note/caption. |
| `filled` | number | 12 | Filled count/value. |
| `total` | number | 48 | Total count/value. |
| `cols` | number | 12 | Column count. |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "pictogram",
  "kicker": "EDIT: sección",
  "title": "EDIT: título del pictograma",
  "fraction": "EDIT: 1 de cada 4",
  "note": "EDIT: cada figura representa una de cada 48 personas relevadas.",
  "filled": 12,
  "total": 48,
  "cols": 12,
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

