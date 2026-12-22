# breaking-news

Breaking news headline

- **Template id:** `breaking-news`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/breaking-news.json`
- **Note:** Uses ambient background and red-accent visual treatment.

## Scaffold

```bash
ui png create breaking-news --out breaking-news.json
```

## Export

```bash
ui png --data breaking-news.json --out breaking-news.png
```

## Data fields

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | breaking-news |
| `pill` | string | ÚLTIMA HORA |
| `time` | string | EDIT: 12:34 · hora local |
| `title` | string | EDIT: el titular de último momento, directo y sin vueltas |
| `support` | string | EDIT: una línea de apoyo con el dato clave que cambia todo. |
| `source` | string | EDIT: fuente · se actualiza |
| `footer` | array | [2 items] |
| `ambient` | boolean | true |

## Example JSON

```json
{
  "template": "breaking-news",
  "pill": "ÚLTIMA HORA",
  "time": "EDIT: 12:34 · hora local",
  "title": "EDIT: el titular de último momento, directo y sin vueltas",
  "support": "EDIT: una línea de apoyo con el dato clave que cambia todo.",
  "source": "EDIT: fuente · se actualiza",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ],
  "ambient": true
}
```

