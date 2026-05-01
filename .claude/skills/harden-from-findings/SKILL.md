---
name: harden-from-findings
description: Genera un backlog priorizado de remediación separando cambios de aplicación, datos e infraestructura con prioridades P1/P2/P3.
allowed-tools: Read Glob Bash(find *) Bash(cat *) Bash(ls *)
disable-model-invocation: false
---

# Skill: harden-from-findings

**Objetivo:** tomar todos los hallazgos del laboratorio (ZAP, Sonar, Kali, manual) y producir un backlog priorizado de remediación listo para ejecutar en la segunda parte de la clase.

## Entradas

Leer:
- `reports/findings/` — findings manuales
- `reports/zap/` — reportes ZAP
- `reports/sonar/` — exports de SonarQube
- `spec.md §8` — catálogo de vectores del lab

## Criterios de priorización

| Prioridad | Criterio |
|---|---|
| P1 (inmediato) | Explotable sin autenticación, permite exfiltración o destrucción de datos, o acceso root |
| P2 (corto plazo) | Requiere autenticación o encadenamiento; reduce la superficie de ataque significativamente |
| P3 (mejora) | Refuerza la postura pero el riesgo residual es bajo |

## Pasos

1. Consolidar todos los hallazgos en una lista única.
2. Eliminar duplicados (el mismo vector detectado por múltiples herramientas).
3. Clasificar en P1/P2/P3 según el criterio anterior.
4. Agrupar por capa: aplicación, datos, infraestructura.
5. Para cada ítem, incluir el archivo/servicio afectado y la acción concreta.

## Formato de salida

### P1 — Remediaciones inmediatas (aplicación)

| # | Hallazgo | Archivo | Acción |
|---|---|---|---|
| 1 | SQLi en `/api/search` (A-02) | `app/app/api/search/route.ts:17` | Reemplazar concatenación por query parametrizada |
| 2 | ... | | |

### P1 — Remediaciones inmediatas (datos)

| # | Hallazgo | Ubicación | Acción |
|---|---|---|---|

### P1 — Remediaciones inmediatas (infraestructura)

| # | Hallazgo | Archivo | Acción |
|---|---|---|---|

### P2 — Remediaciones a corto plazo

[misma estructura]

### P3 — Mejoras de postura

[misma estructura]

### Checklist para la segunda sesión (hardening)

- [ ] Parametrizar todas las consultas SQL
- [ ] Desactivar `multipleStatements` en `dbAdminPool`
- [ ] Migrar MD5 a bcrypt/argon2 con salt único por usuario
- [ ] Agregar middleware de sesión en `/admin/*` y `/api/admin/*`
- [ ] Retirar endpoints `/api/debug/*`
- [ ] Agregar headers de seguridad en `next.config.ts` (CSP, HSTS, X-Frame-Options)
- [ ] Endurecer cookies (Secure, SameSite=Strict, HttpOnly)
- [ ] Cambiar usuario del contenedor app a no-root
- [ ] Segmentar la red en `edge_net` y `data_net`
- [ ] Revalidar con ZAP, SonarQube y Kali — comparar antes/después

### Estimación de esfuerzo

| Prioridad | Cambios | Esfuerzo estimado |
|---|---|---|
| P1 | X cambios | X horas/persona |
| P2 | X cambios | X horas/persona |
| P3 | X cambios | X horas/persona |
