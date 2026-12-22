# myth-vs-reality

Myth vs. reality columns

- **Template id:** `myth-vs-reality`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/myth-vs-reality.json`

## Scaffold

```bash
ui png create myth-vs-reality --out myth-vs-reality.json
```

## Export

```bash
ui png --data myth-vs-reality.json --out myth-vs-reality.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | myth-vs-reality | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título del mito | Main title. |
| `mito` | object | {statement, support} |  |
| `realidad` | object | {statement, support} |  |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "myth-vs-reality",
  "kicker": "EDIT: sección",
  "title": "EDIT: título del mito",
  "mito": {
    "statement": "EDIT: lo que se suele decir, en una frase corta.",
    "support": "EDIT: el matiz o el origen del mito, si suma."
  },
  "realidad": {
    "statement": "EDIT: lo que dicen los datos, en una frase corta.",
    "support": "EDIT: el número que lo respalda."
  },
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

