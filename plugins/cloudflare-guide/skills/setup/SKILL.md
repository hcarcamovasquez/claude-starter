---
name: setup
description: Prepara un proyecto para trabajar con Cloudflare. Revisa la herramienta de línea de comandos, la configuración y los ambientes, acuerda con la persona qué prácticas de la guía va a seguir (nombres, ambientes, secretos) y deja una comprobación de la configuración. Usar cuando un proyecto empieza a usar Cloudflare porque la persona ya lo eligió, o cuando un proyecto que ya lo usa no tiene su configuración ordenada.
---

# Preparar un proyecto para Cloudflare

Tu tarea es dejar el proyecto ordenado para construir y publicar en Cloudflare, y
que ese orden se compruebe solo.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/publishing.md` y
`${CLAUDE_PLUGIN_ROOT}/shared/naming.md` antes de empezar.

## Reglas

- **Esta guía se usa solo si el proyecto ya usa Cloudflare o la persona lo eligió.**
  No la uses para proponer Cloudflare frente a otras opciones.
- **Es una guía, no una obligación.** La persona puede seguirla completa, en parte
  o apartarse. Cuando se aparte, dile el riesgo una vez y respeta su decisión.
- **Los datos se consultan al momento.** Antes de afirmar un precio, un límite o
  una cuota, consúltalo en la documentación oficial como indica
  `${CLAUDE_PLUGIN_ROOT}/shared/sources.md`. Si no lo encuentras, dilo.
- **Habla en simple,** sin jerga y sin emojis. Si usas el nombre de una pieza, di
  en una frase qué es.
- **No dejes a la persona pensando.** Resuelve tú lo que puedas con lo que tengas;
  pregunta solo lo que de verdad le toca decidir a ella, de a una pregunta.

## Paso 1. Mira lo que hay

Sin cambiar nada, revisa:

- si existe un archivo de configuración de Cloudflare, en qué formato y cuántos hay;
- qué piezas usa ya el proyecto y qué ambientes tiene;
- si la herramienta de línea de comandos está en el proyecto y en qué versión;
- si hay secretos escritos a la vista.

Cuenta lo que encontraste en pocas líneas. Si encontraste un secreto a la vista,
dilo primero: es lo más urgente.

## Paso 2. Acuerda qué prácticas seguir

Explica cada una en una línea y pregunta de a una. Lo que la persona no quiera, se
apaga en la configuración de la guía y no se vuelve a mencionar.

1. **Ambientes, primero.** Los nombres dependen de ellos. Pregunta cuáles usa o
   quiere usar; propón dos, uno de prueba y uno público, si no tiene. Di para qué
   sirve cada uno con palabras simples ("el de prueba", "el que usan los
   clientes"), no solo con su nombre técnico.
2. **Nombres ordenados.** Explica la convención proyecto-qué-ambiente con un
   ejemplo del propio proyecto, usando solo ambientes ya acordados.

   **Pregunta: ¿Usamos esta forma de nombrar?**
   Opciones: "Sí", "Sí, pero solo para lo nuevo" y "No".

   El nombre corto del proyecto: si el proyecto ya usa uno (en el Worker o en sus
   paquetes), úsalo y dilo en una línea, sin preguntar. Pregunta solo si no hay
   ninguno o hay más de uno.
3. **Recursos existentes con otros nombres.** No los renombres. Anótalos y dilo.
4. **Declara los ambientes acordados en la configuración,** cada uno en su sección,
   aunque todavía no tengan nada propio. Esto solo escribe el archivo: no crea ni
   publica nada en la cuenta, y dilo así. La comprobación falla si un ambiente
   acordado no está declarado.

## Paso 3. Deja escrita la configuración de la guía

Crea `.claude/cloudflare-guide.json` con lo acordado. Ejemplo:

```json
{
  "project": "tk",
  "environments": ["main", "qa"],
  "rules": { "naming": true }
}
```

Las reglas que se pueden apagar con `false`: `naming`, `secrets`, `migrations`,
`environments`, `observability` y `compatibility`.

## Paso 4. Corrige lo que la persona apruebe

Muestra la lista de lo que cambiarías en el archivo de configuración y espera su
aprobación. No renombres recursos que ya tienen datos ni cambies de formato el
archivo sin que lo pida.

## Paso 5. Registra la comprobación

Corre la comprobación y muestra el resultado:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/config-check.mjs"
```

Si el proyecto usa el arnés `starter`, regístrala entre sus comprobaciones,
con este comando, para que corra antes de cada punto de guardado. Es parte de
seguir la guía: lo que la persona no quiera revisar se apaga en la configuración
de la guía, no dejando la comprobación fuera.

```
node "{{plugin:cloudflare-guide}}/scripts/config-check.mjs"
```

## Paso 6. Costos

Pregunta si la cuenta tiene una alerta o un límite de gasto. Si no, explica la
diferencia entre avisar y bloquear, según
`${CLAUDE_PLUGIN_ROOT}/shared/costs.md`, y ofrece guiarla para configurarlo en el
panel de su cuenta. Lo configura ella.

## Al terminar

Di qué quedó hecho, qué quedó pendiente y qué no pudiste comprobar.
