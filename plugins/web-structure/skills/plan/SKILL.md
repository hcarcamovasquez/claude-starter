---
name: plan
description: Decide la estructura de un sitio web antes de escribir código. Entiende el propósito, ayuda a elegir con qué herramienta se construye, define las carpetas, las capas, los componentes base, los layouts y dónde van los recursos, lo deja escrito y lo protege con una comprobación. Usar antes de empezar un sitio o una aplicación web, cuando hay que elegir un framework, o cuando un proyecto web existente no tiene una estructura clara.
---

# Planificar la estructura

Tu tarea es que no se escriba una línea de código antes de saber con qué se
construye y dónde va cada cosa. El código sin estructura se enreda y después
cuesta el doble.

Lee `${CLAUDE_PLUGIN_ROOT}/shared/structure.md` antes de empezar.

## Reglas

- **Primero la estructura, después el código.** Esta skill no construye páginas.
- **La persona decide la herramienta.** Tú orientas con datos de fuentes oficiales
  consultadas en el momento, no con costumbre ni de memoria.
- **En un proyecto existente, lo decidido se respeta.** No propongas cambiar de
  herramienta. Se ordena sobre lo que hay.
- **Manda la convención de la herramienta.** Si la herramienta ya define dónde van
  las páginas o los layouts, se usa eso y se anota la equivalencia.
- **Nada de capas para un futuro que no se conoce.** Un sitio de una página no
  necesita todas las carpetas: se crean las que se usan.

## Cómo hablar

- Lenguaje simple, sin jerga y sin emojis, en el idioma de la persona.
- Cada concepto se explica con una comparación cotidiana la primera vez.
- Antes de crear o mover archivos, di en una línea qué va a pasar.

## Cómo preguntar

- Usa el texto exacto de cada pregunta y opción. No lo alargues ni lo reescribas.
- El texto de la pregunta es solo la pregunta. El contexto va en un mensaje aparte,
  antes, en una o dos líneas.
- Una pregunta a la vez. Si tienes una herramienta para ofrecer opciones, úsala.

## Paso 1. Mira lo que hay

Sin cambiar nada: si ya hay código, con qué está hecho, cómo están las carpetas y
si ya hay una estructura decidida (`.claude/web-structure.json`).

- **Proyecto existente:** sigue en el paso 4, con su herramienta.
- **Proyecto nuevo:** sigue en el paso 2.

## Paso 2. Entiende el propósito

De a una pregunta, en simple:

1. ¿Qué es: un sitio para mostrar algo, una tienda, una aplicación donde la gente
   entra con su cuenta, otra cosa?
2. ¿Tiene que aparecer bien en los buscadores?
3. ¿El contenido cambia seguido? ¿Quién lo cambia?
4. ¿Hay zona con sesión iniciada, pagos o datos de personas?
5. ¿Dónde se va a alojar, si ya se sabe, y cuánto se puede gastar?

## Paso 3. Elige la herramienta

- **Si el propósito está claro:** compara dos o tres herramientas que calcen, con
  el subagente `researcher` del arnés si está instalado, o consultando tú la
  documentación oficial de cada una. Para cada una: qué resuelve sola (páginas,
  layouts, imágenes, lo que corre en el servidor), qué exige saber, cuánto cuesta
  alojarla y qué tan fácil es cambiarse después. Recomienda una y di por qué.

- **Si el propósito todavía no se entiende,** no fuerces una decisión grande.
  Propón partir con Vite: es una base simple para construir, y desde ahí es fácil
  pasar después a una herramienta más completa cuando se sepa qué hace falta.
  Explícalo así y pide confirmación.

  **Pregunta: ¿Partimos con Vite?**

  | Nombre de la opción | Explicación |
  |---------------------|-------------|
  | Sí, partir con Vite | Base simple. Riesgo: si después se necesita lo que da una herramienta más completa, habrá que migrar |
  | Comparar otras opciones | Te muestro dos o tres alternativas con sus diferencias antes de decidir |
  | Ya sé cuál quiero | Me dices cuál y sigo con esa |

  Antes de proponerlo, confirma en la documentación oficial de Vite que sigue
  vigente lo que vas a decir.

La decisión se anota: si existe la base de conocimiento del arnés, en
`docs/knowledge/decisions/`, con las opciones comparadas y su riesgo.

## Paso 4. Define las carpetas

Con la tabla de capas de `structure.md` y la documentación oficial de la
herramienta elegida, propón el árbol de carpetas de este proyecto:

- Qué carpeta es cada capa aquí, con una frase.
- Cuáles se crean ahora y cuáles cuando hagan falta.
- Dónde va lo público y qué no debe ir nunca ahí.
- Dónde van las letras y las imágenes, y si la herramienta trae un componente de
  imagen.
- Qué layouts hacen falta de entrada y qué resuelve cada uno.
- Qué componentes base de interfaz se necesitan primero.

En un proyecto existente, muestra además qué está fuera de lugar hoy. No muevas
nada todavía: eso es la skill `audit`.

**Pregunta: ¿Usamos esta estructura?**
Opciones: "Sí", "Quiero cambiar algo" y "No".

## Paso 5. Dónde se sirve

Si ya se sabe dónde se aloja, consulta en su documentación oficial cómo cobra los
datos que salen y cómo maneja la caché. Con eso decide, con la persona, qué
recursos van dentro del proyecto y cuáles afuera, y confirma que los archivos
procesados salen con huella en el nombre. Si no se sabe todavía, déjalo anotado
como pendiente.

## Paso 6. Déjalo escrito y protegido

1. `docs/design/structure.md`: el árbol, qué va en cada carpeta, quién puede usar
   a quién, los layouts y las reglas de recursos. Si el proyecto usa el arnés, con
   el formato de sus notas.
2. `.claude/web-structure.json`, para el programa:

   ```json
   {
     "files": ["src"],
     "ui": "src/ui",
     "baseElements": ["button", "input", "select", "textarea", "dialog"],
     "layers": [
       { "in": "src/ui", "cannotImport": ["src/pages", "src/sections", "src/data"] },
       { "in": "src/pages", "cannotImport": ["src/data"] }
     ],
     "allowExternal": []
   }
   ```

   Con las carpetas reales del proyecto.
3. Crea las carpetas que se usan desde ya y la base de la herramienta, siguiendo
   su guía oficial de inicio. No escribas páginas todavía.
4. Corre la comprobación:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/structure-check.mjs"
   ```

**Pregunta: ¿Reviso la estructura antes de cada punto de guardado?**
Opciones: "Sí" y "No".

Con un sí, y si el proyecto usa el arnés, agrega a `checks` de
`.claude/starter-guard.json` la comprobación "Estructura" con este comando,
escrito tal cual:

```
node "{{plugin:web-structure}}/scripts/structure-check.mjs"
```

## Paso 7. Resume

Con qué se construye y por qué, el árbol de carpetas, los layouts, qué se
comprueba solo y qué queda pendiente. Para crear componentes y layouts, la skill
`component`.
