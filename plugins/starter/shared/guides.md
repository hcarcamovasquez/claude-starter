# Cómo se usan las guías instaladas

Una guía es un plugin del catálogo que sabe trabajar con una tecnología o con una
forma de organizar el proyecto. Trae criterio, datos de su documentación oficial y
una comprobación.

## Cuándo se usa una guía

- **Solo cuando el proyecto ya usa esa tecnología o la persona la eligió.** Tener
  la guía instalada no es una razón para proponerla, ni cuenta a favor al comparar
  opciones.
- Las reconoces entre tus skills: son las que traen una skill de preparación para
  esa tecnología.

## Qué hacer cuando una guía aplica

1. **Al comparar opciones:** si la persona ya eligió una tecnología que tiene guía,
   lee los datos de esa guía y dáselos al investigador como punto de partida. Un
   dato de la guía y uno que traiga el investigador que no calcen se dicen los
   dos, con su fuente; no elijas uno en silencio.
2. **Apenas la tecnología queda elegida:** usa la skill de preparación de la guía.
   Con ella se acuerdan las prácticas que el proyecto va a seguir (por ejemplo,
   cómo se nombran las cosas) y queda registrada la comprobación de la guía entre
   las del proyecto.
3. **Al diseñar o cambiar algo que toca esa tecnología:** usa la skill de la guía
   para planificar antes de escribir el plan de la incidencia.
4. **Antes de publicar:** usa la skill de la guía para publicar, si tiene una.

## Es una guía, no una obligación

La persona puede seguir una guía completa, en parte o no seguirla. Lo que no
quiera se apaga en la configuración de esa guía. Si no quiere usarla en este
proyecto, se anota su nombre en `ignoredGuides` de `.claude/starter-guard.json` y
no se vuelve a ofrecer.

## Cómo se hace cumplir

Mientras haya una guía instalada que le sirve al proyecto y que no esté preparada
ni descartada, el arnés lo dice al iniciar cada sesión como un pendiente, y lo
repite como aviso al correr las comprobaciones. Solo hay dos formas de cerrarlo:

- Preparar la guía con su skill de preparación, que registra su comprobación.
- Anotar la guía en `ignoredGuides`, porque la persona dijo que no la quiere seguir.

Eso lo decide la persona. No se deja pasar ni se elige por ella.
