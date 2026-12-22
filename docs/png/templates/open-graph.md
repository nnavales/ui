# open-graph

Social card (Open Graph)

- **Template id:** `open-graph`
- **Canvas:** 1200x630, export 1200x630 (scale 1)
- **Example data:** `ports/png/examples/open-graph.json`
- **Note:** Social card format. Uses its own 1200x630 canvas by default.

## Scaffold

```bash
ui png create open-graph --out open-graph.json
```

## Export

```bash
ui png --data open-graph.json --out open-graph.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | open-graph | Template id (must match template name). |
| `pill` | string | EDIT: sitio.com | Pill/badge text. |
| `title` | string | EDIT: el título que se comparte, corto y claro | Main title. |
| `description` | string | EDIT: una o dos líneas que expliquen de qué va la página,... | Description/body text. |
| `media` | string | EDIT: imagen |  |
| `handle` | string | EDIT: @tu-handle | Handle/account text. |
| `site` | string | EDIT: sitio.com | Site/domain text. |
| `ambient` | boolean | true | Ambient background config object (e.g. accent color). |

## Example JSON

```json
{
  "template": "open-graph",
  "pill": "EDIT: sitio.com",
  "title": "EDIT: el título que se comparte, corto y claro",
  "description": "EDIT: una o dos líneas que expliquen de qué va la página, sin vender humo.",
  "media": "EDIT: imagen",
  "handle": "EDIT: @tu-handle",
  "site": "EDIT: sitio.com",
  "ambient": true
}
```

