# code

Code snippet

- **Template id:** `code`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/code.json`

## Scaffold

```bash
ui png create code --out code.json
```

## Export

```bash
ui png --data code.json --out code.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | code | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título del post | Main title. |
| `subtitle` | string | EDIT: una línea de contexto, opcional. | Supporting title/description. |
| `footer` | array | [2 items] | Footer/source text. |
| `language` | string | javascript | Code language. |
| `code` | string | // EDIT: tu código, líneas cortas (ideal: 6 a 9 líneas, h... | Code/diagram source string. |

## Example JSON

```json
{
  "template": "code",
  "kicker": "EDIT: sección",
  "title": "EDIT: título del post",
  "subtitle": "EDIT: una línea de contexto, opcional.",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente o contexto"
  ],
  "language": "javascript",
  "code": "// EDIT: tu código, líneas cortas (ideal: 6 a 9 líneas, hasta ~55 caracteres)\nconst precios = [12, 19, 14, 23];\nconst total = precios.reduce((sum, n) => sum + n, 0);\nconst promedio = total / precios.length;\nif (total > 40) {\n  console.log(\"Total:\", total, \"Promedio:\", promedio);\n}"
}
```

