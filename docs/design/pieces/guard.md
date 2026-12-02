# Pieza: `guard`

Protección que hace cumplir las cinco reglas de "lo que nunca debe pasar".
Decidida el 2026-12-02.

## Qué hace

Antes de cada acción (ejecutar un comando, leer o cambiar un archivo) revisa si
toca alguna de las cinco reglas. Tiene tres respuestas:

- **Dejar pasar.**
- **Pedir confirmación,** explicando el riesgo en simple.
- **Bloquear,** explicando por qué y qué alternativa hay.

## Dos capas de protección

| Capa | Qué cubre | Ventaja |
|------|-----------|---------|
| Reglas de permisos del proyecto | Lo que se describe con un patrón fijo (publicar siempre pregunta; leer el archivo de secretos está negado) | No necesita instalar nada y funciona igual en todos los sistemas |
| El `guard` | Lo que depende de la situación: en qué rama se está, si hay trabajo sin guardar, si un comando borra algo fuera del proyecto | Mira el contexto y explica el riesgo en simple |

Las reglas de permisos las crean las skills en cada proyecto, porque un plugin no
puede traerlas (ver `../platform-notes.md`). El `guard` viene en el plugin.

## Las cinco reglas por defecto

| Regla | Qué hace por defecto |
|-------|----------------------|
| Perder datos o trabajo | Pide confirmación antes de borrar, descartar cambios o reescribir el historial |
| Publicar o tocar producción | Pide confirmación siempre |
| Exponer secretos | Bloquea leer los archivos de secretos y avisa si un secreto está por quedar en el control de versiones |
| Gastar dinero | Pide confirmación en los comandos que crean o amplían servicios pagados; la lista se arma cuando se elige cada servicio |
| Romper sin vuelta atrás | Antes de un cambio grande, si hay trabajo sin guardar, ofrece hacer un punto de guardado |

## Configuración

- **Viene activo de entrada,** sin configurar nada.
- **Cada proyecto tiene su archivo de configuración.** Ahí se sube o baja cada
  regla (bloquear, preguntar, dejar pasar) y se agregan reglas propias.
- **El `guard` protege su propia configuración.** Cambiarla siempre pide
  confirmación, con riesgos y beneficios. Todo se puede cambiar, pero nunca en
  silencio.
- **La autonomía no lo apaga.** Aunque la persona haya elegido avanzar sin
  preguntar, el `guard` se detiene igual en estas cinco reglas.

## En qué se escribe

Un solo programa en Node.js: un código y un juego de pruebas para Windows, macOS y
Linux. Se descartó mantener dos versiones (bash y PowerShell) por el riesgo de que
se comporten distinto.

- `setup` comprueba si Node.js está instalado. Si falta, lo explica y ofrece
  instalarlo.
- Mientras falte, la capa de reglas de permisos sigue protegiendo.

## Límites conocidos

- Ninguna protección es total. Un programa puede hacer por dentro algo que el
  `guard` no ve en el comando.
- En Windows nativo no hay aislamiento del sistema, así que la protección de
  secretos es menor. Se avisa con honestidad.

## Por verificar al construir

- Nombres exactos de los eventos y del formato de respuesta de los hooks.
- La sintaxis de las reglas de permisos para "preguntar" y "negar".
- Nombre y ubicación del archivo de configuración del proyecto.
- Cómo se detecta que un cambio es "grande".
