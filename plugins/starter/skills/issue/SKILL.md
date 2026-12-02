---
name: issue
description: Crea, muestra y cierra incidencias del proyecto. Una incidencia es cualquier cosa que hay que atender, como un requerimiento, un error, una vulnerabilidad o una regla que rompe algo. Usar cuando la persona quiere anotar algo pendiente, reportar un problema, ver qué falta por hacer o cerrar algo terminado.
---

# Incidencias

Una **incidencia** es cualquier cosa que hay que atender: un requerimiento, un
error, una vulnerabilidad o una regla que rompe algo. Al hablar con la persona di
siempre "incidencia". Usa lenguaje simple, sin jerga y sin emojis.

## Reglas

- **Anotar no es arreglar.** Crear una incidencia no obliga a trabajar en ella.
- **No preguntes lo que puedes deducir.** El tipo y la importancia los propones tú;
  la persona los corrige si quiere.
- **Una incidencia, una cosa.** Si el pedido trae varias, crea una por cada una.
- **Poco texto.** Qué pasa, por qué importa y dónde. Sin relleno.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. Sin paréntesis, explicaciones ni el
  motivo del pedido. El contexto va en un mensaje aparte, antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Dónde viven

- Si el proyecto usa un sistema de incidencias externo (lo dice su `CLAUDE.md` o
  `docs/issues/README.md`), trabaja con ese sistema y no dupliques.
- Si no, viven en `docs/issues/`: un archivo por incidencia y un índice en
  `docs/issues/README.md`.
- Si no existe la base de incidencias, explícalo en una línea y pregunta.

  **Pregunta: ¿Creo la base de incidencias?**
  Opciones: "Sí" y "No".

  Si acepta, créala según `${CLAUDE_PLUGIN_ROOT}/shared/harness-base.md`, pieza
  "Base de incidencias", y agrega su fila en "Dónde buscar" de `CLAUDE.md`.

## Crear

1. Entiende qué hay que anotar. Si falta algo esencial, pregunta eso y nada más.
2. Revisa el índice: si ya existe una incidencia sobre lo mismo, dilo y ofrece
   completar esa en vez de crear otra.
3. Propón tipo e importancia:

   | Tipo | Cuándo |
   |------|--------|
   | requerimiento | Algo nuevo que se quiere |
   | error | Algo que no funciona como debería |
   | vulnerabilidad | Algo que pone en riesgo datos, dinero o acceso |
   | regla | Una regla del proyecto que estorba o rompe algo |

   | Importancia | Cuándo |
   |-------------|--------|
   | alta | Hay riesgo real o bloquea el trabajo |
   | media | Molesta o limita, pero se puede seguir |
   | baja | Conviene, sin apuro |

4. Crea el archivo desde `${CLAUDE_PLUGIN_ROOT}/shared/templates/issue.md`, con
   nombre `NNNN-short-name.md` (el número siguiente, de cuatro cifras, y un nombre
   corto en inglés). Agrega su línea en "Abiertas" del índice.
5. Muestra en dos líneas lo que quedó anotado, con el tipo y la importancia que
   pusiste.

Una vulnerabilidad de importancia alta se avisa de inmediato y con claridad, además
de anotarse.

## Ver

Muestra las incidencias abiertas en una tabla corta, ordenadas por importancia:
número, título, tipo e importancia. Si son muchas, muestra primero las de
importancia alta y di cuántas más hay.

Si la persona pregunta "qué falta" o "qué sigue", responde desde aquí y no de
memoria.

## Trabajar en una

Si la persona quiere atender una incidencia, usa la skill `work`: el plan se escribe
en la incidencia y su estado pasa a "en curso".

## Cerrar

1. Completa "Resultado" en dos o tres líneas: qué se hizo.
2. Cambia el estado a "cerrada" y mueve su línea a "Cerradas" en el índice.
3. Si se cierra sin hacer nada (ya no aplica, estaba duplicada), dilo en "Resultado".
