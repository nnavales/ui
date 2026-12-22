# market-quote

Price, variation and line chart

- **Template id:** `market-quote`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/market-quote.json`
- **Note:** Price + stats + sparkline/chart, with ambient background.

## Scaffold

```bash
ui png create market-quote --out market-quote.json
```

## Export

```bash
ui png --data market-quote.json --out market-quote.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | market-quote | Template id (must match template name). |
| `kicker` | string | EDIT: COTIZACIÓN · TICKER | Small label above title. |
| `price` | string | $1.234,56 |  |
| `delta` | string | ▲ 2,4% hoy |  |
| `deltaTone` | string | up | Delta tone/style (semantic up/down or equivalent supported tone). |
| `stats` | string | EDIT: Apertura $1.180 · Máx $1.240 · Mín $1.175 | Metric/stat items. |
| `chart` | object | {labels, series} | Embedded chart config. |
| `footer` | array | [2 items] | Footer/source text. |
| `ambient` | boolean | true | Ambient background config object (e.g. accent color). |

## Example JSON

```json
{
  "template": "market-quote",
  "kicker": "EDIT: COTIZACIÓN · TICKER",
  "price": "$1.234,56",
  "delta": "▲ 2,4% hoy",
  "deltaTone": "up",
  "stats": "EDIT: Apertura $1.180 · Máx $1.240 · Mín $1.175",
  "chart": {
    "labels": [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun"
    ],
    "series": [
      {
        "name": "EDIT: activo",
        "data": [
          1020,
          1085,
          1042,
          1130,
          1180,
          1235
        ]
      }
    ]
  },
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ],
  "ambient": true
}
```

