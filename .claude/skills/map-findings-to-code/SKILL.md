---
name: map-findings-to-code
description: Toma un hallazgo de ZAP, Sonar o pentest manual y lo mapea al archivo exacto, la causa raíz y propone remediación.
allowed-tools: Read Grep Glob Bash(find *) Bash(cat *) Bash(grep *)
disable-model-invocation: false
---

# Skill: map-findings-to-code

**Objetivo:** dado un hallazgo (texto de alerta, ID del catálogo o descripción libre), encontrar el archivo fuente, la línea responsable, la causa raíz y proponer dos niveles de remediación.

## Entradas esperadas

Proporcionar uno de:
- ID del catálogo del lab: `A-02`, `D-01`, `I-02`...
- Nombre de alerta ZAP: "SQL Injection", "Cookie No HttpOnly Flag"...
- Descripción libre: "el endpoint /api/search acepta payloads SQL"

## Pasos

1. **Identificar el vector en el catálogo (`spec.md §8`):**
   - Buscar el ID o el nombre para encontrar el endpoint/archivo asociado.

2. **Localizar el código responsable:**
   - `grep -rn "pattern" app/` para encontrar la implementación.
   - Leer el archivo completo para entender el contexto.
   - Identificar la línea exacta de la vulnerabilidad.

3. **Analizar la causa raíz:**
   - ¿Es un problema de validación, autorización, configuración o diseño?
   - ¿Qué decisión de diseño lo causó?

4. **Proponer remediación:**
   - **Fix rápido:** el cambio mínimo para mitigar el riesgo (1-5 líneas).
   - **Fix correcto:** la solución completa con buenas prácticas.
   - Incluir el diff o pseudocódigo.

## Formato de salida

```
## Hallazgo: [nombre o ID]

**Vector:** [código del catálogo]
**OWASP 2025:** AXX
**CWE:** CWE-XXX
**Severidad:** Alta/Media/Baja
**Nivel:** Básico/Intermedio/Avanzado

### Ubicación en el código

- **Archivo:** app/app/api/.../route.ts
- **Línea:** 42
- **Función/handler:** GET / POST

### Causa raíz

[Explicación de qué decisión o falta de control causó la vulnerabilidad]

### Fix rápido

[Cambio mínimo para reducir el riesgo inmediato]

### Fix correcto

[Solución completa con buenas prácticas]

### Impacto si no se corrige

[Riesgo de negocio concreto]
```
