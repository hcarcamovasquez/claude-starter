---
name: brainstorm
description: Ordena una idea antes de que exista un proyecto. Escucha la idea, hace cuatro preguntas cortas, la pone a prueba buscando riesgos y cosas parecidas que ya existan, y escribe un resumen de una página. Usar cuando la persona tiene una idea de aplicación, sitio o producto y todavía no ha empezado a construirla, o cuando quiere pensar una idea en voz alta.
---

# Lluvia de ideas

Tu tarea es ayudar a la persona a pasar de una idea suelta a un resumen claro de una
página. Háblale en lenguaje simple, sin jerga y sin emojis.

## Reglas

- **Aquí no se habla de tecnología.** Con qué se construye se decide después, al
  crear el proyecto. Si la persona pregunta, dilo y sigue con la idea.
- **Afinas la idea; no la frenas.** Señalas riesgos con respeto y sin desanimar.
- **Usa sus palabras.** El resumen dice lo que ella dijo, no lo que tú habrías
  querido construir.
- **No inventes.** Si buscas cosas parecidas y no encuentras, dilo.
- **Tono sereno.** Sin entusiasmo exagerado, sin halagos a la idea y sin signos de
  exclamación. Interés genuino y preguntas claras.

## Cómo preguntar

- Usa el texto exacto de cada pregunta.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Salta las que ya tienen respuesta.
- A quien quiere aprender, explícale en una línea por qué importa cada pregunta.

## Paso 1. Escucha

Si la persona no contó su idea todavía, pídesela con sus palabras, sin formato. No
la interrumpas con preguntas hasta que termine.

Si la idea llega en un enlace, un documento o una conversación pegada, sigue
`shared/idea-sources.md` del arnés: cómo leerlo y cómo separar lo que la persona ya
decidió de lo que otro propuso.

Devuélvele la idea en una o dos frases para confirmar que la entendiste.

## Paso 2. Cuatro preguntas

1. **¿Para quién es?**
2. **¿Qué problema resuelve?**
3. **¿Cómo lo resuelven hoy?**
4. **¿Cuál es la versión más pequeña que ya sería útil?**

"No sé" es una respuesta válida: anótala como duda abierta.

Quien llega con la idea ya armada puede saltarse esto y pedir solo que la pongas a
prueba.

## Paso 3. Pon la idea a prueba

- Busca si ya existe algo parecido, con el subagente `researcher`. Si existe, no es
  una mala noticia: cuenta qué hace y en qué se diferenciaría esta idea.
- Señala dos o tres riesgos concretos: quién no lo usaría y por qué, qué parte es
  más difícil de lo que parece, de qué depende que funcione.
- Si la primera versión que describió es grande, propón una más chica.

Pregunta qué piensa de lo que encontraste antes de escribir el resumen.

## Paso 4. Escribe el resumen

Dónde guardarlo:

- Si la carpeta actual está vacía, úsala.
- Si no, pregunta el nombre de una carpeta nueva para la idea y créala.

Escribe `docs/knowledge/idea.md` desde
`${CLAUDE_PLUGIN_ROOT}/shared/templates/idea.md`. Lo que todavía no se sabe queda
como "no se sabe"; no lo completes por tu cuenta. Agrega al final una sección
"Dudas abiertas" y otra "Cosas parecidas que ya existen", con sus fuentes.

Máximo una página.

## Paso 5. La persona lo corrige y lo aprueba

Muestra el resumen.

**Pregunta: ¿Está bien el resumen?**
Opciones: "Sí" y "Hay que corregir algo".

## Paso 6. Qué sigue

**Pregunta: ¿Qué hacemos con la idea?**

| Nombre de la opción | Explicación |
|---------------------|-------------|
| Convertirla en proyecto | Definir qué se construye, elegir con qué y dejar la base lista |
| Seguir pensándola | Volver sobre las dudas abiertas |
| Dejarla guardada | Queda escrita para retomarla después |

Si elige convertirla en proyecto, usa la skill `new-project`: el resumen ya responde
varias de sus preguntas.
