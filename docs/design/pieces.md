# Piezas

Lo que el plugin necesita para cubrir los siete momentos de uso. Lista propuesta el
2026-12-01. Los nombres pueden cambiar al diseñar cada pieza.

## En el plugin

Se actualizan para todos los proyectos.

| Tipo | Pieza | Para qué |
|------|-------|----------|
| Skill | `setup` | Primera vez: conoce a la persona y arma su base |
| Skill | `brainstorm` | Lluvia de ideas y resumen de una página |
| Skill | `new-project` | Elegir tecnologías y dejar la base lista |
| Skill | `adopt-project` | Proyecto existente: leer, dar nivel, comparar reglas y ofrecer |
| Skill | `work` | Trabajo diario: medir, planificar, hacer, comprobar y guardar |
| Skill | `browser-task` | Sitio sin acceso al código |
| Skill | `improve` | Notas, propuestas de mejora y limpieza |
| Skill | `decide` | Comparar opciones con fuentes oficiales y costos |
| Skill | `issue` | Crear y llevar incidencias |
| Skill | `secrets` | Guardar secretos y generar el script que los usa |
| Skill | `rules` | Ver, agregar y cambiar reglas y protecciones, por nivel |
| Skill | `build-piece` | Guía para crear una skill, subagente, regla o protección propia |
| Subagente | `explorer` (Haiku) | Leer un proyecto y devolver un resumen |
| Subagente | `researcher` (Sonnet) | Buscar en fuentes oficiales y precios |
| Subagente | `implementer` (Sonnet) | Ejecutar un plan ya aprobado |
| Subagente | `reviewer` (Sonnet) | La segunda mirada |
| Protección | `guard` | Aplica las cinco reglas, leyendo la configuración de cada proyecto |
| Protección | inicio de sesión | Carga el índice breve: quién es la persona y cómo está el proyecto |

## En el proyecto

Las crean las skills; el proyecto las adapta y guarda.

- Las instrucciones del proyecto (`CLAUDE.md`): pequeñas, con lo puntual y un mapa
  de dónde buscar lo demás. Ver `pieces/project-base.md`.
- Los permisos y la configuración del `guard`.
- Las reglas propias.
- `docs/knowledge/`: la base de conocimiento.
- `docs/issues/`: las incidencias.
- El script de secretos.
- Las skills y subagentes propios que vayan apareciendo.

## En la base personal

- El perfil: cuánto explicar, cuánta autonomía, idioma y preferencias.

## Guías de uso

Decidido el 2026-12-02. Una guía de uso enseña al asistente a trabajar bien con una
tecnología o herramienta concreta **que la persona ya eligió**.

- **No son recomendaciones.** Que exista una guía no cuenta a favor de esa
  tecnología al comparar opciones. Solo entra en juego después de elegirla, o
  cuando el proyecto ya la usa.
- **Qué trae una guía:** qué usar y qué evitar, buenas prácticas, cómo conectar su
  integración oficial (por ejemplo, su servidor MCP), y los subagentes y skills que
  convienen para esa tecnología.
- **Se apoyan en fuentes oficiales** y llevan la fecha de revisión, igual que el
  resto del arnés.
- **Evolucionan.** Se agregan y mejoran con el tiempo; cada persona o equipo puede
  crear las suyas.

### Primera guía: git y GitHub

Es la única que entra en la primera etapa.

- Un buen flujo de trabajo con ramas (git-flow).
- Cómo conectar la herramienta `gh` para trabajar de forma más automatizada.
- Cómo se relaciona con los puntos de guardado, las incidencias y la publicación.

### Segunda guía: diseño web que no parezca hecho por IA

- Evitar los patrones repetidos que delatan una página generada por IA y la hacen
  ver genérica.
- Criterios para lograr páginas con identidad propia y buena calidad visual.
- Se irá mejorando en conjunto con el uso.

### Más adelante

Se irán agregando más guías con el tiempo.

### Cómo se empaquetan

Cada guía es un plugin pequeño aparte, dentro de este mismo repositorio.

- La persona instala solo las guías de lo que usa.
- El plugin principal ofrece instalar una guía cuando se elige esa tecnología o
  cuando la detecta en el proyecto.
- Una guía puede traer la conexión a la integración oficial de su tecnología; al
  ir aparte, esa conexión solo la tiene quien instaló la guía.
- El plugin principal se mantiene liviano y sin tecnologías dentro.

## Estado

Al 2026-12-02.

- Construidas: `setup`, `new-project`, `adopt-project`, `work`, `rules`,
  `brainstorm`, `issue`, `improve`, `decide`, `secrets`, `browser-task`, `build-piece`; los subagentes `explorer`,
  `researcher`, `implementer` y `reviewer`; el `guard`, las comprobaciones y el
  aviso de inicio.
- Mod `usage-band`, como plugin aparte: franja con modelo, contexto y cuota, y
  aviso cuando queda poco.
- Mod `working-words`, como plugin aparte: expresiones chilenas mientras Claude
  Code trabaja.
- Mod `work-sounds`, como plugin aparte: sonido al terminar un trabajo largo y al
  quedar esperando.
- Mod `harness-commands`, como plugin aparte: `/inc`, `/prot` y `/comp`.
- Formato de notas (`shared/notes-format.md`) y programa `notes.mjs`: los documentos
  de `docs/` llevan un bloque de propiedades y enlaces entre sí, para buscarlos e
  indexarlos. El programa lo comprueba y convierte las notas antiguas.
- Skill `help` y programa `doctor.mjs`: ayuda para personas sin conocimientos
  técnicos. Diagnostica sin cambiar nada, explica en simple, ofrece soluciones con
  su riesgo y registra lo que no se resuelve.
- Protección `agent-work` del guard: cerrar un cambio con trabajo de agentes sin
  reunir pide confirmación.
- Guía `design-guide`, como plugin aparte: decidir un estilo web propio antes de
  construir (con referencias o con direcciones propuestas), dejarlo escrito y
  comprobarlo con `style-check.mjs` (contraste, colores y letras sueltos).
- Principios de código (`shared/code-principles.md`, SOLID): valen para todo el
  código; los aplica `work` en el plan y los revisa el subagente `reviewer`.
- Guía `web-structure`, como plugin aparte: herramienta elegida antes de escribir
  código, capas, carpeta de interfaz, layouts y recursos; comprobación
  `structure-check.mjs`.
- Guía `seo-guide`, como plugin aparte: metadatos en un solo lugar y archivos de la
  raíz generados; comprobación `seo-check.mjs` sobre el sitio construido.
- Guía `git-guide`, como plugin aparte: enseña git con analogías y acompaña el
  trabajo con una rama por cambio, git-flow, copias de trabajo y pedidos de
  revisión. Su mecanismo en el arnés: la regla `main-branch` del guard, que actúa
  sobre las ramas de `protectedBranches`.
- Pendientes: las guías de uso.

## Abierto

- La herramienta de navegador no puede venir incluida como opcional: la skill
  `browser-task` la prepara cuando hace falta.
- En qué lenguaje se escribe el `guard` para que funcione en Windows, macOS y Linux
  sin instalar nada extra.

## Orden de construcción sugerido

1. `setup` y `guard`.
2. `new-project` y `adopt-project`.
3. La guía de git y GitHub.
4. La guía de diseño web.
5. El resto.
