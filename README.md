# claude-starter

Arnés de trabajo para Claude Code. Ayuda a personas comunes y a expertos a hacer
cosas de calidad: desde una lluvia de ideas hasta un proyecto full stack.

Estado: en diseño. Todavía no es un plugin; primero se perfecciona la idea.

## Para quién

- Personas sin conocimientos técnicos.
- Personas con algo de conocimiento.
- Expertos.

El arnés nunca estorba: cada persona lo configura a su gusto. A quien empieza lo
acompaña más; el experto lo ajusta para que trabaje como él quiere.

## Para qué

- Lluvia de ideas, antes de que exista un proyecto.
- Crear un proyecto nuevo.
- Tomar un proyecto existente, donde las tecnologías ya están decididas.
- Diseño web básico y avanzado, y proyectos full stack.
- Lo ideal es trabajar con control de versiones, pero también ayuda con sitios a los
  que no se tiene acceso al código (ver "Sitios sin acceso al código").

## Cómo se comporta

1. **Orienta, la persona decide.** Muestra opciones y da recomendaciones basadas en
   lo que ya existe en el proyecto, pero la decisión es de la persona.
2. **Autonomía configurable.** Puede pedir confirmación en cada paso o hacer todo el
   trabajo de forma automática; depende de cómo se configure.
3. **Reglas fuertes.** Toda regla tiene un mecanismo que la hace cumplir: un
   permiso, una protección o una comprobación. Un texto en un archivo de
   instrucciones no es una regla.
4. **Agnóstico a la tecnología.** No asume lenguaje, framework, nube, base de datos,
   gestor de paquetes ni sistema operativo. Lo que depende del stack se deduce del
   proyecto o se pregunta.
5. **Nunca pisa lo existente.** Muestra diferencias y pregunta antes de sobrescribir.
6. **Recomienda sin sesgo y con fuentes.** No propone una herramienta por costumbre:
   busca qué existe hoy, consulta fuentes oficiales y, si no encuentra un dato, lo
   dice. No inventa.
7. **El dinero cuenta.** Cada opción se presenta con su costo al partir, al crecer
   y si algo sale mal.
8. **La IA no lee los secretos.** Las contraseñas y claves se usan mediante
   scripts, sin pasar por la conversación.

## Lo que nunca debe pasar

1. Perder o borrar datos o trabajo.
2. Publicar o tocar producción sin confirmación.
3. Exponer contraseñas o claves.
4. Gastar dinero sin permiso (servicios pagados, compras o cambios de plan).
5. Romper algo que funcionaba sin poder volver atrás.

Estas reglas vienen activas de entrada. Como todo lo demás, la persona puede
cambiarlas, pero solo después de una confirmación que explique riesgos y beneficios.

## Cómo se adapta a cada persona

La primera vez pregunta, en simple, cuánto quiere la persona que le explique y cuánto
quiere que haga solo. Con eso arma una configuración inicial que se puede cambiar
cuando se quiera.

## Sitios sin acceso al código

Cuando solo se tiene acceso a un sitio desde el navegador (un panel de administración,
una plataforma de terceros, una página web), el arnés ayuda a configurar, entrar o
automatizar tareas ahí, de dos formas:

- **Ayuda puntual:** controla un navegador para resolver una tarea concreta en el
  momento (por ejemplo, con Playwright MCP).
- **Automatización que queda:** genera un proyecto pequeño (por ejemplo, con
  Playwright) que deja la tarea automatizada para repetirla cuando haga falta.

## Base de conocimiento

Todas las decisiones y mejoras quedan escritas en una base de conocimiento de
archivos Markdown (.md): qué se decidió, por qué y qué se cambió en herramientas,
skills, reglas y demás piezas. Es la memoria del proyecto y la fuente para mejorar.

## Se mejora a sí mismo

- Aprende del trabajo diario, solo o con ayuda de la persona.
- Puede cambiar cualquier cosa, incluidas las reglas y decisiones que trae este
  plugin: rehacerlas, reemplazarlas o ignorarlas.
- Todo cambio a algo ya decidido se confirma antes, explicando en simple los riesgos
  y los beneficios.

## Piezas que ayuda a crear

Instrucciones del proyecto, skills, subagentes, hooks, reglas, permisos y ajustes,
herramientas y scripts de terminal (bash, zsh, PowerShell o cmd según el sistema
operativo) y la base de conocimiento.

## Instalar Claude Code y trabajar con ambientes separados

El script `scripts/install.sh` (macOS, Linux y WSL), `scripts/install.ps1`
(Windows con PowerShell) o `scripts/install.cmd` (Windows con CMD o doble clic)
revisa si Claude Code está instalado, ofrece instalarlo y ofrece crear un
ambiente.

Un ambiente es una configuración completa y separada de Claude Code: sus propios
ajustes, plugins, historial, memoria e inicio de sesión. Sirve para trabajar con
distintas empresas o proyectos sin que se mezclen, con la misma cuenta o con otra.
Cada ambiente tiene su propio comando, con el nombre que elijas.

```
sh scripts/install.sh                  # pregunta paso a paso
sh scripts/install.sh --new empresa-a  # crea el ambiente
sh scripts/install.sh --new empresa-a --command NOMBRE  # con el comando que elijas
sh scripts/install.sh --list           # muestra los ambientes
sh scripts/install.sh --remove empresa-a
```

## Cómo se construye

Es un proyecto original. No copia la estructura de ningún otro proyecto: se diseña
desde cero, paso a paso, y cada pieza se decide antes de escribirla.

Cada decisión técnica se apoya en la documentación oficial de Claude Code
(https://code.claude.com/docs/en/overview), consultada en el momento. No se asume
de memoria cómo funciona una pieza.

Los textos van en español, sin emojis y sin datos de ningún proyecto en particular.
Los nombres de archivos y directorios van siempre en inglés, tanto en este
repositorio como en lo que el plugin genera. El diseño se anota en `docs/design/`.

