# Conceptos de git, en simple

Material de consulta para explicar. Usa la analogía la primera vez que aparece un
concepto, en una o dos frases, y después usa siempre la misma palabra. No sueltes
toda la lista de una vez: explica lo que la persona necesita en ese momento.

Di el nombre original entre paréntesis la primera vez, porque es el que la persona
verá en GitHub y en otros lugares.

| Concepto | Palabra que usamos | Analogía |
|----------|--------------------|----------|
| repository | repositorio | La carpeta del proyecto con memoria: guarda los archivos y toda su historia |
| commit | punto de guardado | Como guardar la partida en un juego: una foto del proyecto en un momento, con una nota de qué cambió. Siempre se puede volver a ella |
| branch | rama | Una copia paralela del proyecto para probar algo sin tocar lo que funciona. Como escribir un capítulo nuevo en un borrador aparte, no sobre el libro impreso |
| main | rama principal | El libro impreso: lo que está en producción y usan las personas. Solo recibe lo que ya se revisó |
| develop (u otro nombre) | rama de integración | La mesa de armado: ahí se juntan los cambios terminados para probarlos juntos antes de publicarlos |
| merge | unir | Pasar al libro el capítulo que estaba en borrador |
| conflict | choque | Dos personas corrigieron la misma frase de formas distintas, y alguien tiene que decidir cuál queda |
| remote / GitHub | la copia en la nube | Una copia del repositorio en internet: respaldo y lugar de encuentro del equipo |
| push | subir | Mandar tus puntos de guardado a la copia en la nube |
| pull | traer | Bajar a tu equipo lo que otros subieron |
| pull request (PR) | pedido de revisión | Decir "terminé este capítulo, ¿alguien lo revisa antes de pasarlo al libro?" |
| tag | etiqueta de versión | Un marcador en la historia que dice "esta es la versión 1.2" |
| worktree | copia de trabajo | Otro escritorio para el mismo proyecto: una segunda carpeta, con otra rama abierta, que comparte la misma historia. Permite trabajar en dos cosas a la vez sin mezclarlas |
| stash | guardar aparte | Dejar lo que estabas haciendo en un cajón un momento, para atender otra cosa |
| .gitignore | lista de ignorados | Lo que el repositorio no debe guardar nunca: contraseñas, archivos temporales, dependencias |

## Buenas prácticas, con su porqué

Dilas cuando vengan al caso, no como sermón.

- **Nunca trabajes directo en la rama principal.** Es lo que está en producción: un
  error ahí lo ven todos.
- **Una rama, un cambio.** Si una rama mezcla tres cosas, no se puede publicar una
  sin las otras ni deshacer una sola.
- **Ramas cortas.** Mientras más vive una rama, más se aleja del resto y más
  choques trae al unirla.
- **Puntos de guardado pequeños y frecuentes,** cada uno con una nota que diga qué
  cambió y por qué. Quien lea la historia en seis meses, que puedes ser tú, lo
  agradece.
- **Sube seguido.** Lo que solo está en tu equipo se pierde si el equipo falla.
- **Trae antes de empezar.** Partir de una versión vieja es la causa más común de
  choques.
- **Nunca guardes contraseñas ni claves.** Lo que entra a la historia queda ahí
  aunque después se borre.
- **Revisa antes de unir.** Una segunda mirada, aunque sea la tuya al día
  siguiente, encuentra lo que el apuro no vio.
- **No reescribas la historia que ya subiste.** Otros pueden haber partido de ella.
