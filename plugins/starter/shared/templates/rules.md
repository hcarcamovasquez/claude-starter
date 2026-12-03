---
type: rules
created: {{AAAA-MM-DD}}
aliases:
  - Reglas del proyecto
tags:
  - reglas
---

# Reglas del proyecto

Cada regla tiene un mecanismo que la hace cumplir. Una regla sin mecanismo es solo
una orientación, y se anota como tal.

| Mecanismo | Qué tan fuerte es | Dónde vive |
|-----------|-------------------|------------|
| Ajuste o permiso | No se puede saltar | `.claude/settings.json` |
| Protección | Bloquea o pide confirmación antes de actuar | `.claude/starter-guard.json` |
| Comprobación | Un programa revisa el proyecto y falla si no se cumple | `checks` en `.claude/starter-guard.json` |
| Orientación | Solo texto; depende de que se lea y se siga | Este archivo |

Este registro es del nivel Proyecto: vale para todos los que trabajen aquí. Cada
persona puede ajustar las protecciones solo para sí misma en
`.claude/starter-guard.local.json`, que no se comparte.

## Reglas

| Regla | Por qué | Mecanismo | Dónde |
|-------|---------|-----------|-------|
| No leer archivos de secretos | Una clave expuesta no se puede "desexponer" | Permiso y protección | `.claude/settings.json`, regla `secrets` |
| Publicar pide confirmación | Lo publicado sale del equipo | Permiso y protección | `.claude/settings.json`, regla `publish` |
| Borrar o descartar trabajo pide confirmación | Puede no haber vuelta atrás | Protección | regla `data-loss` |
| Gastar dinero pide confirmación | El costo es de la persona | Protección | regla `spend` |
| Las reglas del arnés no cambian en silencio | Una regla que se puede borrar sin aviso no protege | Protección | reglas `guard-config` y `harness-files` |
| Guardar con comprobaciones pendientes pide confirmación | Se guardaría algo sin revisar | Protección | regla `checks` |

## Orientaciones

Lo que todavía no tiene un mecanismo. Si una orientación se incumple más de una vez,
conviene convertirla en una comprobación.

- {{ninguna por ahora}}
