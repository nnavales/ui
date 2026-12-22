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

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | pictogram |
| `kicker` | string | EDIT: sección |
| `title` | string | EDIT: título del pictograma |
| `fraction` | string | EDIT: 1 de cada 4 |
| `note` | string | EDIT: cada figura representa una de cada 48 personas rele... |
| `filled` | number | 12 |
| `total` | number | 48 |
| `cols` | number | 12 |
| `footer` | array | [2 items] |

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

