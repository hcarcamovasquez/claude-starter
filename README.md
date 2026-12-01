# claude-starter

Guía y base para montar un arnés de trabajo con Claude Code en cualquier aplicación,
pensada para que personas no técnicas puedan construir software con límites claros.

Estado: en diseño. Todavía no es un plugin; primero se perfecciona la idea.

## Visión

- Una guía que ayuda a crear, paso a paso, la base de trabajo de un proyecto:
  instrucciones del proyecto (AGENTS.md / CLAUDE.md), skills, subagentes, hooks,
  reglas por ruta, permisos y ajustes (settings), herramientas y scripts de terminal
  (bash, zsh, PowerShell o cmd según el sistema operativo) y una base de conocimiento.
- Un arnés fuerte: límites duros que protegen al usuario de errores caros
  (borrar datos, publicar sin querer, tocar producción, filtrar secretos).
- Se adapta al flujo de trabajo de cada persona, y si un flujo no encaja,
  la guía evoluciona junto con el proyecto en vez de imponerse.

## Principios

1. **Agnóstico a la tecnología.** No asume lenguaje, framework, nube, base de datos,
   gestor de paquetes ni sistema operativo. Todo lo que depende del stack se deduce
   del repositorio o se pregunta.
2. **Sirve para proyectos nuevos y existentes.** En un proyecto vacío ayuda a elegir
   y dejar escrito el stack; en uno ya implementado lee lo que hay y se adapta a él.
3. **Guía, no plantilla rígida.** Propone, explica en lenguaje simple y pide
   confirmación antes de crear o cambiar archivos.
4. **Nunca pisa lo existente.** Muestra diferencias y pregunta antes de sobrescribir.
5. **Repetible.** Se puede volver a correr y solo ofrece lo que falta o cambió.
6. **Sin datos de ningún proyecto en particular.** Nada de nombres, dominios,
   proveedores ni rutas personales.
7. **En español, sin emojis.**

## Hoja de ruta (provisional)

1. Inventario y clasificación de la referencia (genérico / plantilla / específico).
2. Diseño de la estructura (qué vive en la guía y qué se copia al proyecto).
3. Asistente de arranque (bootstrap) que deduce, pregunta, propone y crea.
4. Hook guard genérico y configurable, multiplataforma.
5. Empaquetado como plugin de Claude Code y prueba en un proyecto vacío.
6. Iteración continua.
