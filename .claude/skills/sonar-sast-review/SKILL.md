---
name: sonar-sast-review
description: Revisa issues de SonarQube para lead-lab-demo, los prioriza por severidad y los cruza con el catálogo de vectores del lab.
allowed-tools: Read Grep Glob Bash(jq *) Bash(cat *) Bash(curl *) Bash(find *)
disable-model-invocation: false
---

# Skill: sonar-sast-review

**Objetivo:** convertir el output de SonarQube en un backlog accionable, priorizando los issues de seguridad y cruzándolos con el código fuente.

## Pasos

1. **Obtener issues:**
   - Leer `reports/sonar/issues.json` si existe.
   - Si no existe, intentar: `curl 'http://sonarqube:9000/api/issues/search?projectKeys=lead-lab-demo&resolved=false' -u admin:admin | jq . > reports/sonar/issues.json`

2. **Filtrar por tipo SECURITY y VULNERABILITY:**
   - `jq '[.issues[] | select(.type == "VULNERABILITY" or .type == "SECURITY_HOTSPOT")]' issues.json`

3. **Cruzar con catálogo del lab (`spec.md §8`):**
   - Cada issue de Sonar debe mapearse a uno o más vectores del catálogo (A-01..D-05..I-09).

4. **Identificar issues esperados:**
   - SQL injection en `app/app/api/search/route.ts` y `app/app/api/admin/search/route.ts` (CWE-89).
   - Command injection en `app/app/api/debug/ping/route.ts` (CWE-78).
   - Secretos hardcodeados en `.env.example` (CWE-798).
   - Uso de MD5 en `app/app/api/admin/login/route.ts` (CWE-916).

## Formato de salida

### Resumen

- Total issues: X (Vulnerabilities: X, Security Hotspots: X, Bugs: X, Code Smells: X)
- Deuda técnica estimada

### Issues de seguridad

| Severidad | Regla SonarQube | Archivo:línea | Vector del lab | Remediación |
|---|---|---|---|---|

### Issues NO encontrados por Sonar (requieren DAST o análisis manual)

Lista de vectores del lab que Sonar no detecta (IDOR, broken access control, etc.) y por qué.

### Recomendaciones de remediación por prioridad P1/P2/P3
