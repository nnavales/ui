# diagram

Box-and-arrow diagram

- **Template id:** `diagram`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/diagram.json`

## Scaffold

```bash
ui png create diagram --out diagram.json
```

## Export

```bash
ui png --data diagram.json --out diagram.png
```

## Data fields

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | diagram |
| `kicker` | string | EDIT: sección |
| `title` | string | EDIT: título del diagrama |
| `code` | string | flowchart LR
  A[Inicio] --> B{¿Condición?}
  B -->\|Sí\| C... |
| `footer` | array | [2 items] |

## Example JSON

```json
{
  "template": "diagram",
  "kicker": "EDIT: sección",
  "title": "EDIT: título del diagrama",
  "code": "flowchart LR\n  A[Inicio] --> B{¿Condición?}\n  B -->|Sí| C[Proceso]\n  B -->|No| D[Alternativa]\n  C --> E[Fin]\n  D --> E",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

