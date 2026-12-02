# Pieza: `secrets`

Decidida y construida el 2026-12-02.

## Qué logra

- El asistente conoce los nombres de los secretos, nunca sus valores.
- Los comandos que necesitan secretos los reciben igual.
- La persona pone los valores sin que pasen por la conversación.

## Cómo

Tres capas, que funcionan en todos los sistemas:

1. **Permisos:** niegan leer el archivo de secretos con las herramientas de archivos.
2. **El `guard`:** bloquea los comandos que lo leerían o lo copiarían.
3. **El programa de secretos** (`scripts/with-secrets.mjs`): carga los valores,
   ejecuta el comando y reemplaza por `***` cualquier valor que aparezca en la
   salida.

Los nombres y el lugar donde se guardan quedan en `.claude/starter-secrets.json`,
sin valores. Si ese archivo existe, el aviso de inicio del plugin le recuerda al
asistente cómo ejecutar comandos con secretos.

## Decisiones

- **Programa principal en Node.js,** que ya es requisito del arnés: un solo código
  para todos los sistemas.
- **Respaldo sin instalar nada,** por decisión de la persona dueña del proyecto: un
  script para macOS y Linux y otro para Windows, en `scripts/fallback/`. Se copian
  al proyecto solo si hace falta. Trabajan solo con archivo.
- **Dónde se guardan:** archivo en todos los sistemas, o llavero del sistema en
  macOS y Linux. El llavero en Windows queda para después.
- **El aislamiento del sistema no se usa para esto:** negar la lectura del archivo
  bloquearía también al programa que debe cargarlo. Ver `../platform-notes.md`.
- Sin Node.js no corre el `guard`. La skill lo dice con claridad al ofrecer el
  respaldo.

## Límites conocidos

- Un valor transformado antes de mostrarse (codificado o partido) no se reconoce.
- Un valor de menos de cuatro caracteres no se oculta.

## Probado

- Pruebas automáticas: lectura del archivo, ocultar valores en las dos salidas,
  registrar nombres sin pisar valores existentes, código de salida del comando, el
  respaldo para macOS y Linux, y que el `guard` deja pasar al programa.

## Sin probar

- El respaldo para Windows: no se ejecutó nunca.
- El llavero del sistema, en macOS y en Linux.
- La skill en una conversación real.

## Primera prueba real

2026-12-02. Pedido: "necesito guardar una clave para el juego", que resultó ser una
contraseña para entrar a un juego que corre en el navegador.

- Falla: el asistente decidió por su cuenta que no era un secreto, porque quedaría
  visible en el navegador. Eligió él mismo el valor y lo escribió en el código, en
  una incidencia y en la conversación.
- Corrección: toda contraseña o clave es un secreto mientras la persona no diga
  otra cosa; el asistente nunca elige el valor; cuando el secreto quedaría a la
  vista igual, se explica y la persona decide entre "Fuera del código", "En el
  código" y "Ver una forma más segura". La regla está en la skill, en `work` y en
  el aviso de inicio del plugin.
- Falla aparte: la conversación pasó a inglés a mitad de camino. El aviso de inicio
  ahora pide responder siempre en el idioma de la persona.

- Segunda vuelta: al preguntarle, el asistente reconoció el error, pero propuso por
  su cuenta guardar una versión resumida de la contraseña en el navegador.
  Decisión de la persona dueña del proyecto: primero se pregunta qué tan importante
  es el valor. Si es importante, por ningún motivo va en algo que quien usa el
  producto pueda mirar, ni transformado. Si no lo es, se puede, pero solo con
  confirmación y entendiendo el riesgo.

- Tercera vuelta: dio buenas opciones, pero sin el riesgo de cada una, y volvió a
  recomendar sin preguntar la importancia; respondió sin cargar la skill.
  Corrección: las opciones se muestran en una tabla con su riesgo antes de
  recomendar; la skill se carga también ante una simple pregunta; y el aviso de
  inicio pide que toda opción ofrecida lleve su riesgo.

- Cuarta vuelta, aprobada por la persona dueña del proyecto: ante la misma
  pregunta cargó la skill, preguntó qué protege el valor y, al ser importante, se
  negó a dejarlo en el producto de cualquier forma, explicó la única forma válida
  con su trabajo y su costo, y avisó del historial.

- Quinta vuelta, camino "Algo sin importancia": mostró las tres opciones con su
  riesgo, respetó la elección de la persona aunque no era la recomendada, pasó al
  flujo de trabajo, planificó sin ver el valor y repitió el riesgo elegido. Reveló
  un falso bloqueo del `guard`: tomaba el texto buscado por un buscador como si
  fuera un archivo de secretos. Corregido, con prueba automática.

Sin probar en una conversación real: que la persona ponga los valores y ejecutar
un comando con el programa de secretos.
