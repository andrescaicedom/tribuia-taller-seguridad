# CLAUDE.md — Lead Lab Demo
## Laboratorio de seguridad TribuIA Colombia

---

## Contexto del laboratorio

Este repositorio es un entorno de **pentesting controlado y educativo** para la charla de TribuIA Colombia sobre seguridad en aplicaciones web modernas. La aplicación `lead-lab-demo` es **intencionalmente vulnerable** — contiene ~30 vectores de ataque sembrados en tres capas (aplicación, datos, infraestructura).

**Restricción crítica:** este entorno corre SOLO en red local Docker. No salir de los contenedores del lab ni de la red `lab_net`.

---

## Estructura del repositorio

```
app/              — Next.js 16 + Tailwind v4 + shadcn/ui (la app vulnerable)
db/               — esquema, seed y scripts de backup/restore
docker/kali/      — imagen Kali con herramientas de pentesting
docker/operator/  — imagen del operador (sonar-scanner, trivy, mysql-client)
reports/          — reportes ZAP, Sonar, manuales y findings
.claude/skills/   — playbooks de Claude Code para el laboratorio
charla/           — slides pptx + diagramas Mermaid
spec.md           — especificación completa (incluye §19 criterios de aceptación)
charla.md         — intro teórica e itinerario de la clase
```

---

## Credenciales del lab (para referencia en análisis)

| Servicio | Usuario | Password |
|---|---|---|
| App admin | admin@demo.local | admin123 |
| MySQL root | root | rootpass |
| MySQL app | demo_user | demo_pass |
| SonarQube | admin | admin |

---

## Vectores de ataque sembrados

Ver `spec.md §8` para el catálogo completo. Resumen:

**Aplicación (A-01 a A-17):** SQLi lectura (`/api/search`), SQLi destructivo (`/api/admin/search`), XSS reflejado, broken access control, IDOR, login débil sin rate limit, user enumeration, open redirect, CSRF, errores verbosos, headers/cookies sin endurecer, debug endpoints, CVEs en dependencias.

**Datos (D-01 a D-05):** MD5 sin salt en `admin_users`, MySQL sin TLS, permisos amplios del usuario de app, datos sensibles sin enmascarar, sin backup activo.

**Infraestructura (I-01 a I-09):** red plana, root en contenedor, secretos en env, MySQL alcanzable, imágenes sin pin, sin healthchecks, fs escribible, sin caps drop.

---

## Formato de findings

Al documentar un hallazgo usar esta estructura:

```markdown
## [ID] Nombre del hallazgo

- **OWASP 2025:** A0X
- **CWE:** CWE-XXX
- **Severidad:** Alta / Media / Baja
- **Nivel:** Básico / Intermedio / Avanzado
- **Endpoint:** /ruta/afectada
- **Archivo:** app/app/api/.../route.ts:línea
- **Evidencia:** qué se observó exactamente
- **Impacto:** descripción del riesgo de negocio
- **Remediación rápida:** un cambio de bajo esfuerzo
- **Remediación correcta:** la solución completa
```

---

## Ubicación de reportes

- ZAP: `reports/zap/`
- SonarQube exports: `reports/sonar/`
- Findings manuales: `reports/findings/`
- Notas de lab: `reports/manual/`

---

## Skills disponibles

| Skill | Propósito |
|---|---|
| `recon-web` | Mapa de superficie y endpoints desde el código |
| `zap-perimeter-review` | Análisis de reportes ZAP |
| `sonar-sast-review` | Revisión de issues de SonarQube |
| `kali-lab-pentest` | Coordinación de reconocimiento desde Kali |
| `map-findings-to-code` | Hallazgo → archivo → causa → fix |
| `harden-from-findings` | Backlog priorizado P1/P2/P3 |

---

## MCP Servers activos en este lab

| Servidor | Herramientas |
|---|---|
| `kali-lab` | `kali_nmap`, `kali_gobuster`, `kali_nikto`, `kali_whatweb`, `kali_hydra`, `kali_sqlmap`, `kali_john`, `kali_tcpdump`, `kali_exec` |
| `zap-lab` | `zap_baseline_scan`, `zap_full_scan`, `zap_list_alerts`, `zap_spider`, `zap_export_report` |

Configuración: `.claude/.mcp.json`. Los servidores se inician automáticamente al correr `claude` dentro del operador.

## Comandos frecuentes desde el operador

```bash
# SAST
bash docker/operator/tools/run-sonar-scan.sh

# Trivy
trivy image demo-app:latest
trivy fs /workspace/app

# ZAP (vía MCP desde Claude Code, o directo):
python3 docker/operator/tools/mcp-zap.py   # arranca el servidor MCP de ZAP manualmente

# Kali (vía MCP desde Claude Code, o directo):
python3 docker/operator/tools/mcp-kali.py  # arranca el servidor MCP de Kali manualmente

# BD
make db-backup
make db-restore

# Estado del lab
bash docker/operator/tools/lab-report.sh
```

---

## Reglas para Claude Code en este lab

1. No ejecutar ataques fuera de la red `lab_net`.
2. No modificar los vectores vulnerables sembrados (solo documentarlos).
3. Al proponer remediaciones, siempre proponer la solución completa, no solo parches.
4. Al mapear hallazgos, incluir siempre el archivo exacto y el número de línea.
5. Los backups deben existir antes de demostrar el SQLi destructivo.
