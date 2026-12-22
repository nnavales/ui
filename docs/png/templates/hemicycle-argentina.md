# hemicycle-argentina

PNG template.

- **Template id:** `hemicycle-argentina`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/hemicycle-argentina.json`

## Scaffold

```bash
ui png create hemicycle-argentina --out hemicycle-argentina.json
```

## Export

```bash
ui png --data hemicycle-argentina.json --out hemicycle-argentina.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | hemicycle | Template id (must match template name). |
| `kicker` | string | Argentina | Small label above title. |
| `title` | string | Diputados | Main title. |
| `subtitle` | string | 257 bancas | Supporting title/description. |
| `footer` | array | [2 items] | Footer/source text. |
| `parties` | array | [8 items] | Hemicycle parties/items. |

## Example JSON

```json
{
  "template": "hemicycle",
  "kicker": "Argentina",
  "title": "Diputados",
  "subtitle": "257 bancas",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ],
  "parties": [
    {
      "name": "Fuerza Patria",
      "seats": 97,
      "color": "#53a8e8"
    },
    {
      "name": "La Libertad Avanza",
      "seats": 93,
      "color": "#9556c8"
    },
    {
      "name": "Provincias Unidas",
      "seats": 17,
      "color": "#f39c2c"
    },
    {
      "name": "PRO",
      "seats": 14,
      "color": "#ffd21f"
    },
    {
      "name": "Provinciales",
      "seats": 12,
      "color": "#35b558"
    },
    {
      "name": "Frente de Izquierda",
      "seats": 4,
      "color": "#e53935"
    },
    {
      "name": "UCR",
      "seats": 3,
      "color": "#c62828"
    },
    {
      "name": "Otros",
      "seats": 17,
      "color": "#9aa3a8"
    }
  ]
}
```

