---
name: recon-web
description: Mapea la superficie de ataque de lead-lab-demo leyendo el repositorio y devuelve tabla de endpoints, parámetros, archivos clave e hipótesis de riesgo.
allowed-tools: Read Grep Glob Bash(find *) Bash(cat *) Bash(ls *)
disable-model-invocation: false
---

# Skill: recon-web

**Objetivo:** producir un mapa completo de la superficie de ataque de la aplicación leyendo el código fuente — sin ejecutar nada.

## Pasos

1. **Listar rutas de la app:**
   - `find app/app -name "page.tsx" -o -name "route.ts"` → inventario de páginas y route handlers.
   - Para cada ruta API (`route.ts`), identificar: método HTTP, parámetros recibidos (body/query), dependencias de BD.

2. **Identificar vectores directos en el código:**
   - Buscar `dbReadPool.query` o `dbAdminPool.query` con concatenación de strings.
   - Buscar `exec(` o `execAsync(` para command injection.
   - Buscar `process.env` expuesto en respuestas.
   - Buscar ausencia de validación de sesión en rutas `/admin`.

3. **Revisar configuración de infra:**
   - `docker-compose.yml`: redes, usuario, variables de entorno.
   - `app/Dockerfile`: usuario, CMD, EXPOSE.
   - `app/next.config.ts`: headers de seguridad.
   - `app/.env.example`: secretos en repositorio.

4. **Revisar modelo de datos:**
   - `db/init.sql`: esquema, tipos de datos, almacenamiento de contraseñas.

## Formato de salida

### Mapa de endpoints

| Ruta | Método | Auth | Params | Riesgo potencial |
|---|---|---|---|---|
| / | GET | ninguna | — | — |
| /admin/login | GET/POST | ninguna | email, password | A-03, A-10, A-14 |
| ... | | | | |

### Vectores identificados en código

Para cada vector: `ID | Archivo:línea | Descripción | OWASP 2025`

### Hipótesis de riesgo (para validar manualmente o con ZAP)
