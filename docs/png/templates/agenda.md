# agenda

Weekly agenda grid

- **Template id:** `agenda`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/agenda.json`

## Scaffold

```bash
ui png create agenda --out agenda.json
```

## Export

```bash
ui png --data agenda.json --out agenda.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | agenda | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título de la semana | Main title. |
| `subtitle` | string | EDIT: lunes a domingo · semana del 12 al 18 | Supporting title/description. |
| `days` | array | [7 items] | Agenda days/items. |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "agenda",
  "kicker": "EDIT: sección",
  "title": "EDIT: título de la semana",
  "subtitle": "EDIT: lunes a domingo · semana del 12 al 18",
  "days": [
    {
      "label": "Lun",
      "number": 12,
      "today": true,
      "events": [
        {
          "time": "09:00",
          "text": "EDIT: evento"
        }
      ]
    },
    {
      "label": "Mar",
      "number": 13,
      "events": [
        {
          "time": "18:30",
          "text": "EDIT: evento"
        }
      ]
    },
    {
      "label": "Mié",
      "number": 14,
      "events": []
    },
    {
      "label": "Jue",
      "number": 15,
      "events": [
        {
          "time": "10:00",
          "text": "EDIT: evento"
        },
        {
          "time": "19:00",
          "text": "EDIT: evento"
        }
      ]
    },
    {
      "label": "Vie",
      "number": 16,
      "events": []
    },
    {
      "label": "Sáb",
      "number": 17,
      "events": [
        {
          "time": "11:00",
          "text": "EDIT: evento"
        }
      ]
    },
    {
      "label": "Dom",
      "number": 18,
      "events": []
    }
  ],
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

