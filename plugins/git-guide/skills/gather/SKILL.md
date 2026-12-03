---
name: gather
description: Reúne en la rama del cambio el trabajo que los agentes y subagentes dejaron en sus propias ramas y copias de trabajo. Usar cuando terminan los agentes que trabajaron en copias de trabajo propias, cuando la persona pide juntar o reunir el trabajo de los agentes, o antes de terminar un cambio en el que trabajaron varios agentes.
---

# Reunir el trabajo de los agentes

Un agente que trabaja en su propia copia de trabajo deja sus puntos de guardado en
su propia rama. No llegan solos a la rama del cambio: hay que reunirlos. Esta
skill lo hace con un programa, para que sea siempre igual y no se pierda nada.

Háblale a la persona en lenguaje simple, sin jerga y sin emojis, en su idioma.

## Encargo a los agentes

Cuando encargues trabajo a un agente que escribe archivos en su propia copia,
incluye siempre esto en el encargo, con el nombre real de la rama del cambio:

> Rama del cambio: `<rama>`. Tu copia de trabajo nace de otra base: antes de
> empezar, ejecuta `git reset --hard <rama>` para partir de ella. Guarda tu
> trabajo con puntos de guardado en tu rama. Antes de entregar, ponte al día con
> `git rebase <rama>`. No unas tu rama a ninguna otra ni la subas: quien te lanzó
> reúne las entregas.

Además, reparte los archivos: cada agente recibe los suyos, y dos agentes no tocan
el mismo archivo. Es lo que evita los choques al reunir.

## Cuándo reunir

**Apenas llega cada entrega,** no al final. Cuando un agente termina, reúne su
rama antes de seguir con otra cosa. Así el trabajo nunca queda esperando y el
siguiente agente parte de una base que ya lo incluye.

## Reglas

- **Se reúne en la rama del cambio,** nunca en la principal ni en la de
  integración. El programa se niega si estás en una de ellas.
- **No fuerces.** Si el programa se detiene, lee por qué y resuélvelo.
- **Lo que dice un agente se comprueba.** Antes de reunir, mira qué trae su rama.
- **Una rama de agente no se borra sin reunir.** Nunca uses `git branch -D` ni
  quites su copia a la fuerza: el programa la limpia solo después de unirla.

## Paso 1. Mira qué hay por reunir

```
sh "${CLAUDE_PLUGIN_ROOT}/scripts/gather.sh" --list
```

Muestra cada rama con trabajo que falta aquí, y avisa si alguna tiene cambios sin
guardar. Si aparece una rama que no es de los agentes de este cambio, no la
reúnas: puede ser el trabajo de otra conversación.

## Paso 2. Reúne

Las ramas de los agentes de este cambio, en el orden en que conviene unirlas:

```
sh "${CLAUDE_PLUGIN_ROOT}/scripts/gather.sh" <rama> [<rama>...] --clean
```

- Une cada rama a la actual, una por una.
- Con `--clean`, después de unir quita la copia de trabajo y borra la rama.
- `--agents` en vez de los nombres reúne todas las ramas creadas por Claude Code
  (las que empiezan con `worktree-`).

Si la persona no eligió que avances sin preguntar, confirma antes.

**Pregunta: ¿Reúno el trabajo de los agentes?**
Opciones: "Sí" y "Muéstrame primero".

## Paso 3. Si el programa se detiene

- **Cambios sin guardar en una rama:** mira qué son en esa copia de trabajo. Si
  son parte del trabajo, haz ahí el punto de guardado; si no, pregunta.
- **Choque:** el programa no une esa rama y deja todo como estaba. Explica en
  simple qué archivos chocan y resuélvelo con la skill `rescue`, mirando las dos
  versiones. Nunca elijas una completa sin mirar.

Las ramas reunidas antes de detenerse quedan reunidas; el programa dice cuáles.

## Paso 4. Comprueba

Corre las comprobaciones del proyecto con todo reunido: dos trabajos que funcionan
por separado pueden fallar juntos. Di qué ramas se reunieron, cuáles no y por qué,
y qué se comprobó.
