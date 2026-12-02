# Reglas transversales

Reglas que valen en todos los momentos de uso. Decididas el 2026-12-01.

## Toda regla tiene un mecanismo

Decidido el 2026-12-02. Una regla escrita en un archivo de instrucciones es débil:
el asistente puede no seguirla y cualquiera puede borrarla. Una regla vale lo que
vale el mecanismo que la hace cumplir.

Al crear una regla, el arnés elige el mecanismo más fuerte que sirva:

| Mecanismo | Fuerza | Ejemplo |
|-----------|--------|---------|
| Ajuste o permiso | No se puede saltar | Leer secretos está negado |
| Protección (`guard`) | Bloquea o pide confirmación antes de actuar | Publicar pide confirmación |
| Comprobación | Un programa revisa el proyecto y falla si la regla no se cumple | Una regla sobre cómo debe estar el código |
| Orientación | Solo texto | Lo que no se puede revisar con un programa |

Consecuencias:

- `CLAUDE.md` no contiene reglas: solo qué es el proyecto, lo esencial y el mapa
  "Dónde buscar".
- Las reglas se registran en `docs/rules.md`, cada una con su mecanismo.
- El flujo de trabajo diario lo activa el plugin al iniciar cada conversación, no
  un texto del proyecto.
- Las piezas del arnés (instrucciones, reglas, permisos, comprobaciones) no cambian
  en silencio: el `guard` pide confirmación.
- Guardar con comprobaciones que fallan o sin correr pide confirmación.

## Recomendaciones sin sesgo y con fuentes

Un modelo de IA tiende a recomendar las herramientas que más vio al entrenarse,
aunque no sean las mejores para el caso. El arnés evita eso.

1. **No recomienda por costumbre.** Ninguna tecnología, servicio o herramienta se
   propone solo porque el modelo la conoce.
2. **Excepción: lo que el proyecto ya usa.** En un proyecto existente puede
   recomendar seguir con lo que ya está, y lo dice así: "te lo recomiendo porque ya
   lo usas".
3. **Busca afuera antes de recomendar.** Revisa qué opciones existen hoy y consulta
   sus fuentes oficiales: documentación y páginas de precios.
4. **Honestidad.** Si un dato no aparece en una fuente oficial, lo dice. No inventa
   precios, límites ni características. Cada dato importante lleva su fuente y la
   fecha en que se consultó.
5. **Queda escrito.** La decisión, sus razones y sus fuentes se guardan en la base
   de conocimiento.

## El dinero es parte de toda decisión

Desarrollar casi siempre es gratis; lo que cuesta es publicar y mantener. A veces
publicar también es gratis si se elige bien, pero si el proyecto despega, tarde o
temprano hay que pagar.

Por eso cada opción se presenta con su costo en tres momentos:

- **Al partir:** qué incluye la capa gratuita y cuáles son sus límites.
- **Al crecer:** qué pasa con la cuenta cuando hay tráfico o más datos, y desde
  qué punto se empieza a pagar.
- **Si algo sale mal:** qué tan fácil es que la cuenta se dispare (por un error de
  diseño o un mal uso) y qué topes o alertas ofrece el servicio.

También se indica qué tan difícil y caro es cambiarse a otra opción después. El
presupuesto de la persona, de ahora y a futuro, se pregunta y se respeta.

## Secretos

Un secreto es una contraseña, una clave o cualquier dato que da acceso a algo.

1. **La IA nunca lee los secretos.** Puede saber que existen y cómo se llaman, pero
   no ve sus valores.
2. **Dónde se guardan.** En el llavero del sistema operativo o en otro almacén
   externo; también vale un archivo `.env` que queda fuera del control de versiones.
3. **Cómo se usan sin leerlos.** El arnés genera un script según el sistema
   operativo (bash, zsh, PowerShell o cmd) que carga los secretos y ejecuta el
   comando que los necesita. La IA ejecuta el script; los valores no pasan por la
   conversación.
4. **Protección.** Leer directamente el archivo de secretos queda bloqueado.

Por verificar con la documentación oficial al construir: cómo se bloquea la lectura
tanto desde las herramientas de archivos como desde la terminal, y qué límites
tiene ese bloqueo (por ejemplo, un programa que imprime un secreto en pantalla).
