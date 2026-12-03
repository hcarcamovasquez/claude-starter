# claude-starter

Un arnés de trabajo para [Claude Code](https://code.claude.com/docs/en/overview).
Ayuda a construir cualquier tipo de aplicación con calidad, tanto a personas sin
conocimientos técnicos como a expertos: acompaña paso a paso, explica en simple y
pone protecciones para que no se pierda trabajo, no se publique por error y no se
expongan contraseñas.

Está en español y no depende de ninguna tecnología: sirve para cualquier lenguaje,
herramienta o sistema operativo.

## Qué trae

Son nueve plugins. El principal es `starter`; los demás son opcionales y se instalan
por separado.

| Plugin | Qué es |
|--------|--------|
| [`starter`](plugins/starter) | El arnés: crea o adopta un proyecto, guía el trabajo y lo protege |
| [`git-guide`](plugins/git-guide) | Guía de git y GitHub: enseña los conceptos y acompaña el trabajo con una rama por cambio |
| [`design-guide`](plugins/design-guide) | Guía de diseño web: decidir un estilo propio, dejarlo escrito y comprobar que el sitio lo respete |
| [`web-structure`](plugins/web-structure) | Guía de estructura web: elegir la herramienta antes de escribir código, capas, componentes base, layouts y recursos |
| [`seo-guide`](plugins/seo-guide) | Guía de SEO: metadatos en un solo lugar, sitemap, robots y datos estructurados |
| [`usage-band`](plugins/usage-band) | Una franja siempre visible con el modelo, el contexto y la cuota que quedan |
| [`harness-commands`](plugins/harness-commands) | Comandos cortos para ver las incidencias, las protecciones y las comprobaciones |
| [`work-sounds`](plugins/work-sounds) | Un sonido al terminar un trabajo largo y al quedar esperando una respuesta |
| [`working-words`](plugins/working-words) | Cambia las palabras que se ven mientras Claude trabaja por expresiones chilenas |

## Instalar

Necesitas Claude Code, versión 2.1.275 o posterior. Si no lo tienes, mira
"Instalar Claude Code y trabajar con ambientes" más abajo.

Dentro de Claude Code, una línea por plugin:

```
/plugin install starter --marketplace hcarcamovasquez/claude-starter
/plugin install git-guide --marketplace hcarcamovasquez/claude-starter
```

Los otros siete se instalan igual, cambiando el nombre.

### Actualizar

Los plugins siguen los cambios de este repositorio, pero no se actualizan solos.
Para traer lo último, en la terminal:

```
claude plugin marketplace update claude-starter
claude plugin update starter@claude-starter
```

La segunda línea se repite por cada plugin instalado. Los cambios se ven en la
siguiente sesión, o al escribir `/reload-plugins` en una sesión abierta. También
se puede desde `/plugin`, en la pestaña de instalados.

El arnés usa Node.js para sus protecciones. Sin Node.js las skills funcionan, pero
las protecciones no se activan.

## Empezar

Abre Claude Code en la carpeta de tu proyecto, o en una carpeta vacía, y pide lo
que necesitas con tus palabras:

| Si quieres... | Di algo como... |
|---------------|-----------------|
| Configurar el arnés a tu gusto | "configura el arnés" |
| Pensar una idea antes de que exista un proyecto | "tengo una idea, ayúdame a pensarla" |
| Empezar un proyecto desde cero | "quiero crear un proyecto nuevo" |
| Usar el arnés en un proyecto que ya existe | "adopta este proyecto" |
| Hacer un cambio | "quiero agregar..." o "arregla..." |
| Pedir ayuda cuando algo no funciona | "ayuda, algo no funciona" |

## Lo que hace el arnés `starter`

**Empezar y trabajar**

- `setup`: pregunta cuánto quieres que te explique y cuánto que haga solo.
- `brainstorm`: ordena una idea antes de construir.
- `new-project` y `adopt-project`: preparan un proyecto nuevo o uno existente.
- `work`: el flujo de cada cambio: medir, planificar, hacer, comprobar y guardar.
- `help`: diagnostica un problema sin cambiar nada y ofrece soluciones con su
  riesgo.

**Decidir y registrar**

- `decide`: compara opciones con datos de fuentes oficiales, incluido el costo.
- `issue`: registra lo que hay que atender.
- `notes`: mantiene los documentos del proyecto como notas con propiedades y
  enlaces, fáciles de buscar.

**Proteger y mejorar**

- `rules`: muestra y cambia las protecciones y las reglas del proyecto.
- `secrets`: guarda contraseñas y claves fuera del proyecto y las usa sin que
  pasen por la conversación.
- `improve` y `build-piece`: mejoran el arnés y crean piezas nuevas de Claude Code.
- `browser-task`: resuelve tareas en un sitio web al que solo se entra por el
  navegador.

Trae además cuatro subagentes: `explorer`, `researcher`, `implementer` y
`reviewer`.

## Las protecciones

Vienen activas desde el principio. Antes de cada acción, un programa revisa lo que
Claude va a hacer y pide confirmación o lo bloquea cuando la acción:

1. puede perder o borrar datos o trabajo;
2. publica o toca producción;
3. lee o expone contraseñas o claves;
4. gasta dinero;
5. cambia las propias protecciones o los archivos del arnés;
6. guarda sin que pasen las comprobaciones del proyecto;
7. guarda directo en una rama protegida, o cierra un cambio dejando trabajo de
   agentes sin reunir.

Cada persona puede ajustarlas, para todo el proyecto o solo para sí misma. Cambiar
una protección también pide confirmación.

## Cómo se comporta

- **Orienta y la persona decide.** Muestra opciones con el riesgo de cada una y
  recomienda, pero no elige por ti.
- **La autonomía se configura.** Puede preguntar en cada paso o avanzar solo.
- **Toda regla tiene un mecanismo.** Un permiso, una protección o una
  comprobación. Un texto en un archivo de instrucciones no cuenta como regla.
- **No inventa.** Consulta fuentes oficiales en el momento y, si no encuentra un
  dato, lo dice.
- **No pisa lo que existe.** Muestra la diferencia y pregunta antes de reemplazar.
- **El dinero cuenta.** Cada opción se presenta con su costo al partir, al crecer
  y si algo sale mal.

## Instalar Claude Code y trabajar con ambientes

Hay un script que revisa si Claude Code está instalado, ofrece
instalarlo con su instalador oficial y ofrece crear un ambiente.

Un ambiente es una configuración completa y separada de Claude Code: sus propios
ajustes, plugins, historial, memoria e inicio de sesión. Sirve para trabajar con
distintas empresas o proyectos sin que se mezclen, con la misma cuenta o con otra.
Cada ambiente tiene su propio comando, con el nombre que elijas.

No hace falta descargar el repositorio. Hay dos formas, y las dos hacen lo mismo.

### Ejecutarlo directo

Copia la línea de tu sistema en la terminal y el script pregunta paso a paso.

**macOS, Linux y WSL**

```
curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh
```

**Windows, en PowerShell o en CMD**

```
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.ps1 | iex"
```

### Descargarlo y abrirlo

| Sistema | Archivo | Cómo se abre |
|---------|---------|--------------|
| Windows | [install.cmd](https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.cmd) | Con doble clic. Sirve solo: descarga lo que le falta |
| macOS, Linux y WSL | [install.sh](https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh) | En la terminal: `sh ~/Downloads/install.sh` |

Para descargar, haz clic derecho sobre el enlace y elige "Guardar enlace como". Con
un clic normal el navegador muestra el archivo en vez de guardarlo, lo que sirve
para leerlo antes. Windows puede mostrar un aviso al abrir un archivo descargado
de internet.

### Dejarlo instalado en el equipo

Al terminar, el script ofrece quedarse en tu equipo como el comando `claude-envs`.
Así, la próxima vez no hay que descargar nada:

```
claude-envs                                   # pregunta paso a paso
claude-envs --new empresa-a                   # crea el ambiente
claude-envs --new empresa-a --command NOMBRE  # con el comando que elijas
claude-envs --list                            # muestra los ambientes
claude-envs --remove empresa-a                # lo quita, con confirmación
claude-envs --install                         # lo actualiza a la última versión
claude-envs --uninstall                       # quita el comando; los ambientes quedan
```

En Windows las opciones se escriben `-New`, `-Command`, `-List`, `-Remove`,
`-Install` y `-Uninstall`.

### El nombre del ambiente y su comando

Cada ambiente tiene dos nombres:

| Qué | Ejemplo | Para qué |
|-----|---------|----------|
| El nombre del ambiente | `empresa-a` | Lo identifica. Su configuración queda en la carpeta `.claude-empresa-a` de tu carpeta personal |
| Su comando | `claude-empresa-a` | Lo que escribes en la terminal para abrir Claude Code en ese ambiente |

Si no dices nada, el comando es `claude-` seguido del nombre. Para elegir otro más
corto o más fácil de recordar, se usa `--command`:

```
claude-envs --new empresa-a                 # se abre con: claude-empresa-a
claude-envs --new empresa-a --command ea    # se abre con: ea
```

En el modo paso a paso, el script pregunta las dos cosas: primero el nombre y
después el comando. El comando no puede ser `claude`, que es el de tu configuración
de siempre, ni `claude-envs`.

Antes de instalar o quitar algo, el script siempre pregunta.

### Sin preguntas, en una línea

Las mismas opciones sirven al ejecutarlo directo:

```
curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh -s -- --new empresa-a
curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh -s -- --install
```

```
powershell -NoProfile -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((irm https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.ps1))) -New empresa-a"
```

## Estado

Es un proyecto en construcción, hecho y probado por una persona.

**Probado en uso real, en macOS:** del arnés, `new-project`, `work`, `rules`,
`secrets`, `brainstorm`, `issue`, `decide`, `improve`, `build-piece`, `help` y
`notes`; las protecciones; el script de ambientes; y los cuatro plugins de
interfaz. De la guía de git: `setup`, `start` y `finish`. La instalación desde
GitHub está probada con `starter`. Las guías `design-guide`, `web-structure` y
`seo-guide` se probaron en un sitio de prueba.

**Sin probar todavía:**

- Windows: los scripts `install.ps1`, `install.cmd` y `with-secrets.ps1`; ejecutar
  el script sin descargar el repositorio; y dejarlo instalado como `claude-envs`.
- Guardar secretos en el llavero del sistema.
- De la guía de git: `gather`, `release`, `learn`, `rescue` y todo lo que usa
  GitHub.
- `adopt-project` de principio a fin, y `browser-task` en un sitio ajeno.
- Los sonidos de `work-sounds` solo se oyen en la terminal de macOS.

Si algo falla, abre una incidencia en
[GitHub](https://github.com/hcarcamovasquez/claude-starter/issues).

## Para quien quiera mirar por dentro

- El diseño y sus decisiones están en [`docs/design/`](docs/design).
- Las pruebas se corren con `node --test tests/*.test.mjs`.
- Para cargar los plugins desde una copia local, sin instalarlos:
  `claude --plugin-dir ruta/a/claude-starter/plugins`.
- Los textos van en español y sin emojis. Los nombres de archivos y carpetas van
  en inglés.

## Licencia

[MIT](LICENSE).
