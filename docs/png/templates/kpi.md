# kpi

Big number / milestone

- **Template id:** `kpi`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/kpi.json`
- **Note:** Big metric card with optional ambient background.

## Scaffold

```bash
ui png create kpi --out kpi.json
```

## Export

```bash
ui png --data kpi.json --out kpi.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | kpi | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `label` | string | EDIT: nombre de la métrica |  |
| `value` | string | 1.000.000 |  |
| `support` | string | EDIT: el hito en una línea, sin vueltas. | Supporting text. |
| `delta` | string | ▲ 24% vs. año anterior |  |
| `deltaTone` | string | up | Delta tone/style (semantic up/down or equivalent supported tone). |
| `footer` | array | [2 items] | Footer/source text. |
| `ambient` | boolean | true | Ambient background config object (e.g. accent color). |

## Example JSON

```json
{
  "template": "kpi",
  "kicker": "EDIT: sección",
  "label": "EDIT: nombre de la métrica",
  "value": "1.000.000",
  "support": "EDIT: el hito en una línea, sin vueltas.",
  "delta": "▲ 24% vs. año anterior",
  "deltaTone": "up",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ],
  "ambient": true
}
```

