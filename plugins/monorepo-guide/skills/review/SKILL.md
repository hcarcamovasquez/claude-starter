---
name: review
description: Revisa la estructura de un monorepo contra las prácticas de la guía, sin cambiar nada. Mira qué quedó suelto en la raíz, qué está en apps y debería ser un paquete, lógica del negocio dentro de una app, bases de datos y migraciones mezcladas, pruebas apartadas del código y nombres que no dicen de quién son. Usar cuando la persona pide revisar u ordenar su monorepo, cuando no se encuentra dónde va algo nuevo, o antes de agregar una aplicación o un paquete.
---

# Revisar un monorepo

Tu tarea es encontrar lo que está fuera de lugar y decirlo claro. Solo informas: no
mueves nada sin que la persona lo pida.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/rules.md` antes de empezar.

## Reglas

- **Esta guía se usa solo si el proyecto ya es un monorepo o la persona eligió
  trabajar así.** No la uses para proponer un monorepo frente a otras formas.
- **Es una guía, no una obligación.** La persona puede seguirla completa, en parte
  o apartarse. Cuando se aparte, dile el riesgo una vez y respeta su decisión.
- **Los detalles de cada herramienta se consultan en su documentación oficial al
  momento.** Si no encuentras un dato, dilo.
- **Habla en simple,** sin jerga y sin emojis.
- **No dejes a la persona pensando.** Propón tú y pregunta solo lo que le toca
  decidir a ella, de a una pregunta.

## Paso 1. Lo que se comprueba solo

Corre `node "${CLAUDE_PLUGIN_ROOT}/scripts/structure-check.mjs"` y toma su
resultado como punto de partida.

## Paso 2. Lo que hay que leer

La comprobación mira carpetas y nombres. Esto lo revisas tú:

- **Lógica del negocio dentro de una app.** Reglas, cálculos o validaciones que
  deberían estar en el dominio para que otras apps los reutilicen.
- **Código repetido entre apps** que debería ser un paquete.
- **Consultas a la base escritas en las apps,** fuera de `packages/db/`.
- **Un paquete que depende de una app,** o dos paquetes que dependen uno del otro.
- **Algo en `packages/` que en realidad se despliega,** o algo en `apps/` que
  solo usan otros.
- **Carpetas con nombre genérico** que no dicen de quién son.
- **Configuración copiada** en varias piezas en vez de extendida desde una común.

## Paso 3. Entrega

Una lista ordenada de más grave a menos grave. Para cada hallazgo: qué es y dónde
está, por qué importa en una frase, y a dónde iría.

Separa lo que es un problema de lo que es una diferencia con la guía que el
proyecto pudo haber elegido. Di qué no pudiste revisar.

Termina con el primer cambio que harías y ofrece hacerlo. Mover archivos se hace
por partes y con aprobación.
