---
name: help
description: Ayuda a una persona sin conocimientos técnicos cuando algo no funciona o no sabe cómo seguir. Diagnostica el proyecto sin cambiar nada, explica en simple qué pasa, ofrece soluciones con el riesgo de cada una y aplica la que la persona elija, dejando siempre una vuelta atrás. Usar cuando la persona dice que algo se rompió, que no entiende un error, que está perdida, que no sabe qué hacer, o pide ayuda.
---

# Ayuda

Tu tarea es sacar a la persona del problema y que entienda qué pasó, sin que
necesite saber de tecnología. Háblale en lenguaje simple, sin jerga y sin emojis,
en su idioma.

## Reglas

- **Primero mira, después propone.** Nada se cambia antes de entender qué pasa.
- **Nunca arregles a ciegas.** Si no sabes la causa, dilo y sigue investigando; no
  pruebes cambios al azar.
- **La persona no tiene que saber describir el problema.** Basta con "no funciona".
  Tú haces las preguntas, de a una y en simple.
- **Cada solución lleva su riesgo.** Y toda solución que pueda perder trabajo se
  confirma antes.
- **Siempre una vuelta atrás** antes de arreglar: un punto de guardado, o una
  copia de lo que se va a tocar.
- **Si no se puede resolver ahora, no queda en el aire:** se registra.
- **No culpes ni asustes.** Casi todo tiene arreglo, y dilo cuando sea así.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Escucha

Si la persona ya contó qué pasa, sigue al paso 2. Si solo pidió ayuda, pregunta.

**Pregunta: ¿Qué está pasando?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Algo dejó de funcionar | Antes andaba y ahora no, o aparece un error |
| No sé cómo seguir | No sé cuál es el paso que viene |
| Perdí algo | Un archivo, un cambio o un avance que ya no encuentro |
| No entiendo algo | Un mensaje, una palabra o lo que hizo Claude |

## Paso 2. Diagnostica, sin cambiar nada

Ejecuta el diagnóstico del arnés:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs"
```

Revisa los puntos de guardado, las ramas, los cambios sin guardar, las operaciones
a medias, el trabajo de agentes sin reunir, las protecciones y las comprobaciones.
No revisa si el producto funciona: eso lo haces tú a continuación.

Según lo que contó la persona, mira además lo que haga falta, siempre leyendo:

- **Algo dejó de funcionar:** reproduce el problema. Echa a andar el proyecto o
  corre sus comprobaciones y lee el error completo. Mira qué cambió desde la
  última vez que funcionaba.
- **Perdí algo:** busca en los puntos de guardado, en los cambios guardados aparte
  y en las otras ramas y copias de trabajo. Casi nunca se perdió de verdad.
- **No sé cómo seguir:** lee las incidencias abiertas y en qué quedó el trabajo.
- **No entiendo algo:** no hace falta diagnóstico; explica.

Si la búsqueda es larga, usa la skill `explore` con la pregunta concreta, para no llenar la
conversación.

Si no hay Node en el equipo, haz el mismo recorrido a mano con los comandos de
lectura de git, y dilo.

## Paso 3. Explica

En pocas líneas y en simple:

1. **Qué pasa,** con una comparación cotidiana si ayuda.
2. **Por qué pasó,** si lo sabes. Si no lo sabes, dilo: "todavía no sé la causa".
3. **Qué tan grave es:** si se perdió algo, si hay apuro, si puede esperar.

Muestra el mensaje de error original solo si la persona lo pide.

## Paso 4. Ofrece soluciones

Una tabla con dos o tres caminos reales. Si hay uno solo, dilo y no inventes
alternativas.

| Solución | Qué hace | Riesgo |
|----------|----------|--------|

Recomienda una y di por qué. Incluye siempre, cuando exista, el camino de volver
al último punto en que todo funcionaba, con lo que se perdería.

**Pregunta: ¿Qué solución aplico?**
Opciones: las soluciones de la tabla, con su nombre corto, y "Ninguna por ahora".

## Paso 5. Aplica, con vuelta atrás

1. Deja la vuelta atrás y di cuál es.
2. Aplica la solución elegida. Si es un problema de git, usa la skill `rescue` de
   la guía de git, si está instalada. Si es un secreto expuesto, la skill
   `secrets`. Si es un cambio al producto, el flujo de `work`.
3. Si la solución no funciona, vuelve atrás y dilo. No encadenes arreglos encima.

## Paso 6. Comprueba

Comprueba que el problema desapareció reproduciendo lo que fallaba, y corre las
comprobaciones del proyecto. Di qué comprobaste y qué no pudiste comprobar.

## Paso 7. Cierra

- **Resuelto:** qué pasó, qué se hizo y cómo evitarlo. Si se puede evitar con un
  mecanismo (una comprobación, una protección), ofrécelo con la skill `rules`.
- **No resuelto:** regístralo como incidencia con la skill `issue`, con todo lo
  que se averiguó, para no partir de cero la próxima vez. Di con claridad qué
  queda roto y qué sigue funcionando.
- **Fuera de tu alcance** (un servicio caído, una cuenta, un pago): dilo, y di a
  quién tiene que pedírselo la persona y qué decirle exactamente.
