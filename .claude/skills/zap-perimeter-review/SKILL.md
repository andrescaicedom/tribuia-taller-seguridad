---
name: zap-perimeter-review
description: Revisa hallazgos de ZAP para lead-lab-demo y prioriza validaciones manuales y fixes en código.
allowed-tools: Read Grep Glob Bash(python3 *) Bash(jq *) Bash(cat *) Bash(find *)
disable-model-invocation: false
---

# Skill: zap-perimeter-review

**Objetivo:** convertir reportes de ZAP en acciones concretas: hallazgos priorizados, validaciones sugeridas y remediaciones iniciales.

## Pasos

1. **Leer reportes en `reports/zap/`:**
   - Buscar `*.json` (formato preferido para parseo).
   - Si solo hay `.html`, extraer las alertas relevantes.

2. **Clasificar por severidad:**
   - High / Medium / Low / Informational.
   - Priorizar: headers ausentes (muy detectables), cookies inseguras, XSS reflejado, SQLi.

3. **Cruzar con el código fuente:**
   - Para cada alerta, identificar el archivo y la línea responsable.
   - Relacionar con los vectores del catálogo (`spec.md §8`).

4. **Verificar hallazgos clave esperados:**
   - `X-Frame-Options` ausente → A-02, `next.config.ts`.
   - `Content-Security-Policy` ausente → A-02, `next.config.ts`.
   - Cookie `lab_session` sin flags → A-12, `app/app/api/admin/login/route.ts`.
   - Parámetro `q` reflejado → A-06, `app/app/admin/leads/page.tsx`.

## Formato de salida

### Resumen ejecutivo

- Total de alertas: X (High: X, Medium: X, Low: X)
- Cobertura de rutas escaneadas

### Hallazgos priorizados

| Prioridad | Alerta | Ruta | Archivo | OWASP 2025 | Fix sugerido |
|---|---|---|---|---|---|

### Validaciones manuales sugeridas

Lista de checks que ZAP no puede verificar automáticamente (lógica de autorización, IDOR, etc.)

### Remediación inicial
