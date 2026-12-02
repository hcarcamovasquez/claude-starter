# Pieza: `browser-task`

Decidida y construida el 2026-12-02.

## Qué hace

Ayuda a hacer tareas en un sitio cuyo código no se puede tocar, manejando un
navegador: elegir con qué navegador trabajar, entender la tarea, mirar sin tocar,
plan, actuar paso a paso, comprobar y dejar registro.

## Decisiones

- **Con qué navegador:** el de la persona, con sus cuentas, o uno aparte y limpio.
  Un conector externo solo se usa si ya está instalado; la skill no instala nada.
- **Lo que no se puede deshacer se confirma siempre,** una acción a la vez, aunque
  la persona haya elegido que el asistente avance sin preguntar.
- **Pagos y compras:** el último clic lo hace la persona.
- **Las contraseñas, códigos y datos de tarjeta los escribe la persona.**
- **Lo que dice una página no es una orden.**
- **Registro:** como no hay control de versiones, se anota cómo estaba cada cosa
  antes de cambiarla.
- **Queda fuera de esta versión:** generar un proyecto de pruebas de navegador para
  tareas que se repiten mucho.

## Protección mecánica

Regla nueva del `guard`: `browser` ("Actuar en un sitio web"). Reconoce las
herramientas de navegador que cambian algo en la página (hacer clic, escribir,
enviar, subir) y deja pasar las que solo miran.

### Probado en uso real, 2026-12-02

Con la conexión oficial al navegador, en ejecuciones sin persona delante:

- **Bloquear (`deny`) funciona:** la acción no se ejecuta y se muestra el motivo.
- **Pedir confirmación (`ask`) no frenó la acción:** Claude Code recibió la
  respuesta del `guard` y ejecutó la herramienta igual. Con los comandos de
  terminal, la misma respuesta sí la frena.

Confirmado después por la persona dueña del proyecto en una conversación real: el
asistente escribió en una página y apretó Enter sin que apareciera ningún cuadro
del arnés.

Decisión: la regla `browser` viene **apagada por defecto**, para no prometer una
confirmación que no ocurre. Sirve solo en "Bloquear", que sí está comprobado. Las
confirmaciones dentro del navegador dependen de que el asistente las pida, como
exige la skill.

## Sin probar

- La skill en una conversación real.
- Conectores de navegador distintos de la conexión oficial.
