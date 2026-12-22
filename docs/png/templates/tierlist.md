# tierlist

Tier list tiles

- **Template id:** `tierlist`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/tierlist.json`

## Scaffold

```bash
ui png create tierlist --out tierlist.json
```

## Export

```bash
ui png --data tierlist.json --out tierlist.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | tierlist | Template id (must match template name). |
| `title` | string | EDIT: título de la tierlist | Main title. |
| `rows` | array | [4 items] | Rows/items (template-specific objects). |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "tierlist",
  "title": "EDIT: título de la tierlist",
  "rows": [
    {
      "tier": "S",
      "color": "var(--accent-red)",
      "tiles": [
        {
          "src": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='%23e3b341'/><path d='M50 18 60 42 86 42 65 58 73 84 50 69 27 84 35 58 14 42 40 42Z' fill='%237045a5'/></svg>"
        },
        {
          "src": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23aceafe'/><text x='50' y='68' font-size='52' text-anchor='middle' fill='%23176b85' font-family='sans-serif' font-weight='bold'>P</text></svg>"
        },
        {
          "text": "AB"
        }
      ]
    },
    {
      "tier": "A",
      "color": "var(--accent-orange)",
      "tiles": [
        {
          "text": "XY"
        },
        {
          "src": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23f7abd1'/><circle cx='50' cy='50' r='26' fill='%23a83269'/></svg>"
        },
        {
          "text": "12"
        },
        {
          "text": "Z"
        }
      ]
    },
    {
      "tier": "B",
      "color": "var(--accent-yellow)",
      "tiles": [
        {
          "text": "B1"
        },
        {
          "text": "B2"
        },
        {
          "text": "B3"
        }
      ]
    },
    {
      "tier": "C",
      "color": "var(--accent-green)",
      "tiles": [
        {
          "text": "C1"
        },
        {
          "text": "C2"
        }
      ]
    }
  ],
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

