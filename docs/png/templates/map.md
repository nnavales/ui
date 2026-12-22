# map

Argentina choropleth by province

- **Template id:** `map`
- **Canvas:** 768x1152 (vertical), export 1536x2304
- **Example data:** `ports/png/examples/map.json`
- **Note:** Argentina choropleth. Uses vertical canvas by default.

## Scaffold

```bash
ui png create map --out map.json
```

## Export

```bash
ui png --data map.json --out map.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | map | Template id (must match template name). |
| `title` | string | EDIT: título del post | Main title. |
| `heading` | string | TOP 10 NACIONAL |  |
| `footer` | array | [2 items] | Footer/source text. |
| `palette` | array | [10 items] | Color palette config. |
| `regions` | array | [23 items] | Map regions values. |
| `list` | array | [10 items] |  |

## Example JSON

```json
{
  "template": "map",
  "title": "EDIT: título del post",
  "heading": "TOP 10 NACIONAL",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ],
  "palette": [
    "var(--accent-red)",
    "var(--accent-sky)",
    "var(--accent-green)",
    "var(--accent-lilac)",
    "var(--accent-yellow)",
    "var(--accent-rose)",
    "var(--accent-cyan)",
    "var(--accent-orange)",
    "#7a1f3d",
    "#a66a2c"
  ],
  "regions": [
    {
      "name": "Jujuy",
      "value": "Isabella"
    },
    {
      "name": "Salta",
      "value": "Isabella"
    },
    {
      "name": "Formosa",
      "value": "Isabella"
    },
    {
      "name": "Chaco",
      "value": "Isabella"
    },
    {
      "name": "Misiones",
      "value": "Olivia"
    },
    {
      "name": "Corrientes",
      "value": "Olivia"
    },
    {
      "name": "Entre Ríos",
      "value": "Emma"
    },
    {
      "name": "Catamarca",
      "value": "Isabella"
    },
    {
      "name": "Tucumán",
      "value": "Valentina"
    },
    {
      "name": "Santiago del Estero",
      "value": "Olivia"
    },
    {
      "name": "San Juan",
      "value": "Isabella"
    },
    {
      "name": "La Rioja",
      "value": "Isabella"
    },
    {
      "name": "Córdoba",
      "value": "Sofía"
    },
    {
      "name": "Santa Fe",
      "value": "Jazmín"
    },
    {
      "name": "San Luis",
      "value": "Victoria"
    },
    {
      "name": "Mendoza",
      "value": "Catalina"
    },
    {
      "name": "La Pampa",
      "value": "Emilia"
    },
    {
      "name": "Buenos Aires",
      "value": "Valentina"
    },
    {
      "name": "Río Negro",
      "value": "Valentina"
    },
    {
      "name": "Neuquén",
      "value": "Isabella"
    },
    {
      "name": "Chubut",
      "value": "Valentina"
    },
    {
      "name": "Santa Cruz",
      "value": "Sofía"
    },
    {
      "name": "Tierra del Fuego",
      "value": "Martina"
    }
  ],
  "list": [
    {
      "name": "Isabella",
      "color": "var(--accent-red)"
    },
    {
      "name": "Valentina",
      "color": "var(--accent-lilac)"
    },
    {
      "name": "Olivia",
      "color": "var(--accent-sky)"
    },
    {
      "name": "Sofía",
      "color": "var(--accent-yellow)"
    },
    {
      "name": "Jazmín",
      "color": "var(--accent-rose)"
    },
    {
      "name": "Victoria",
      "color": "var(--accent-cyan)"
    },
    {
      "name": "Emilia",
      "color": "#7a1f3d"
    },
    {
      "name": "Martina",
      "color": "#a66a2c"
    },
    {
      "name": "Emma",
      "color": "var(--accent-green)"
    },
    {
      "name": "Catalina",
      "color": "var(--accent-orange)"
    }
  ]
}
```

