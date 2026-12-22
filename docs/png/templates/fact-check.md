# fact-check

Fact-check verdict

- **Template id:** `fact-check`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/fact-check.json`

## Scaffold

```bash
ui png create fact-check --out fact-check.json
```

## Export

```bash
ui png --data fact-check.json --out fact-check.png
```

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | fact-check | Template id (must match template name). |
| `kicker` | string | EDIT: FACT-CHECK | Small label above title. |
| `verdict` | string | FALSO | Verdict label. |
| `verdictColor` | string | var(--accent-red) | Verdict color (hex or supported color value). |
| `verdictSub` | string | EDIT: exagerado, pero con un fondo real. |  |
| `claim` | string | “EDIT: la afirmación textual que se está verificando, tal... | Claim text being evaluated. |
| `evidence` | array | [3 items] | Evidence/supporting text. |
| `source` | string | EDIT: fuentes consultadas · fecha de verificación | Source/attribution text. |
| `footer` | array | [2 items] | Footer/source text. |

## Example JSON

```json
{
  "template": "fact-check",
  "kicker": "EDIT: FACT-CHECK",
  "verdict": "FALSO",
  "verdictColor": "var(--accent-red)",
  "verdictSub": "EDIT: exagerado, pero con un fondo real.",
  "claim": "“EDIT: la afirmación textual que se está verificando, tal cual se dijo.”",
  "evidence": [
    "EDIT: evidencia a favor, con su dato.",
    "EDIT: evidencia en contra, con su dato.",
    "EDIT: conclusión en una línea."
  ],
  "source": "EDIT: fuentes consultadas · fecha de verificación",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ]
}
```

