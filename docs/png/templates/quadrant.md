# quadrant

2x2 quadrant chart

- **Template id:** `quadrant`
- **Canvas:** 1024x1024 (square), export 2048x2048
- **Example data:** `ports/png/examples/quadrant.json`
- **Note:** 2x2 quadrant. Uses square canvas by default.

## Scaffold

```bash
ui png create quadrant --out quadrant.json
```

## Export

```bash
ui png --data quadrant.json --out quadrant.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | quadrant | Template id (must match template name). |
| `title` | string | EDIT: título del post | Main title. |
| `footer` | array | [2 items] | Footer/source text. |
| `labels` | boolean | true | Chart labels toggle or labels data depending on template. |
| `data` | object | {items, xAxis, yAxis} | Chart/template data payload; shape depends on preset/template. |

## Example JSON

```json
{
  "template": "quadrant",
  "title": "EDIT: título del post",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ],
  "labels": true,
  "data": {
    "items": [
      {
        "name": "Luterana",
        "x": -45,
        "y": 55
      },
      {
        "name": "Presbiteriana",
        "x": -25,
        "y": 38
      },
      {
        "name": "Metodista",
        "x": -22,
        "y": 12
      },
      {
        "name": "Anglicana",
        "x": 18,
        "y": 62
      },
      {
        "name": "Ortodoxa oriental",
        "x": 48,
        "y": 48
      },
      {
        "name": "Católica",
        "x": 78,
        "y": 68
      },
      {
        "name": "Ortodoxa de Oriente",
        "x": 58,
        "y": 18
      },
      {
        "name": "Bautista",
        "x": -42,
        "y": -28
      },
      {
        "name": "Pentecostal",
        "x": -18,
        "y": -42
      },
      {
        "name": "Evangélica",
        "x": -62,
        "y": -68
      },
      {
        "name": "Iglesia de Cristo",
        "x": -28,
        "y": -72
      },
      {
        "name": "Testigo de Jehová",
        "x": 38,
        "y": -18
      },
      {
        "name": "Santo de los Últimos Días",
        "x": 72,
        "y": -38
      },
      {
        "name": "Adventista del Séptimo Día",
        "x": 42,
        "y": -60
      }
    ],
    "xAxis": {
      "left": "Descentralizado",
      "right": "Centralizado"
    },
    "yAxis": {
      "top": "Institucional",
      "bottom": "Personal"
    }
  }
}
```

