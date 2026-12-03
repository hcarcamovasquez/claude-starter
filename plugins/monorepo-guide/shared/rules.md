# Cómo se ordena un monorepo

Un monorepo es un solo repositorio con varias aplicaciones y paquetes que se
comparten código entre sí.

Estas reglas son **criterio de uso** de quien escribió la guía, no una norma
oficial. Cada proyecto decide cuáles sigue, todas o algunas. Sirven con cualquier
gestor de paquetes que maneje espacios de trabajo.

## Lo primero: pensar en lo que vendrá

Desde el primer día se asume que el proyecto va a crecer: otra aplicación, otra
base de datos, otro paquete. Por eso la forma completa se arma al principio,
aunque hoy exista una sola aplicación. Nunca se deja una carpeta en la raíz sin
pensar qué más habrá después a su lado.

## La forma

```
apps/          todo lo que se sirve o se despliega
packages/      lo que otros usan y no se despliega solo
migrations/    los cambios de cada base de datos, una carpeta por base
docs/          los documentos del proyecto
```

En la raíz queda solo la configuración de todo el proyecto. Ningún código de una
pieza vive ahí.

## apps o packages

| Va en `apps/` | Va en `packages/` |
|---------------|-------------------|
| La aplicación web | Las utilidades |
| El backend o la API | Las bibliotecas comunes |
| Cada servicio que se despliega | Las definiciones de las bases de datos |
| Todo lo que se sirve | El dominio: los tipos y la lógica del negocio |
| | La configuración compartida |

La pregunta para decidir: **¿se sirve o se despliega por sí solo?** Si sí, es una
app. Si existe para que otros lo usen, es un paquete.

## El dominio

Los tipos del negocio y sus reglas van juntos en un paquete propio, por ejemplo
`packages/domain`, para que todas las apps los reutilicen. Las apps sirven y
conectan; las reglas del negocio no viven dentro de ellas. Si una regla del negocio
aparece escrita en una app, pertenece al dominio.

## Los nombres

- La carpeta es corta y dice lo que es: `apps/web`, `apps/api`, `packages/db`.
- El nombre del paquete lleva el prefijo del proyecto: `@proyecto/web`,
  `@proyecto/db`.
- Los nombres van en inglés, en minúsculas y con guiones.

## Las bases de datos

Cada base tiene su carpeta dentro de `packages/db/`, se use una biblioteca para
definirla o se escriba directo:

```
packages/db/
  directory/
    schemas/     las tablas, un archivo o carpeta por tema
    queries/     las consultas, un archivo o carpeta por tema
  workspace/
    schemas/
    queries/
```

- **Todo separado.** Nada de un archivo único con todas las tablas o todas las
  consultas: cada tema en su archivo o carpeta, para que se encuentre rápido.
- Las consultas viven aquí, no repartidas por las apps.

## Las migraciones

Van en la raíz, en `migrations/`, **una carpeta por base**:

```
migrations/
  directory/
  workspace/
  project/
```

Nunca archivos sueltos en `migrations/`: al leer la ruta se tiene que saber a qué
base corresponde cada cambio. El nombre de cada carpeta es el mismo que el de su
base en `packages/db/`.

## Las pruebas

Cada prueba va al lado del código que prueba: `tickets.ts` y `tickets.test.ts` en
la misma carpeta. No se juntan en una carpeta `test/` aparte.

## La configuración compartida

La configuración que usan todas las piezas va en un paquete común, por ejemplo
`packages/config`, y cada app o paquete la extiende. No se copia en cada uno.

## Depender de otro paquete del proyecto

Un paquete pide a otro del mismo proyecto con `workspace:*`. Así siempre usa la
versión que está en el repositorio.

## Trabajar sin compilar a mano

Al desarrollar, un cambio en un paquete se ve en la app que lo usa sin compilar
nada a mano. Cómo se logra depende de las herramientas del proyecto y de lo que
sean compatibles entre sí: se decide al armarlo y se anota como decisión.

## Un solo gestor de paquetes

El proyecto usa uno y todos sus comandos lo usan. No se mezclan dos.

## Lo que dice la documentación oficial

Revisado el 2026-12-03. Antes de afirmar un detalle de una herramienta, consulta su
documentación en ese momento.

| Dato | Fuente |
|------|--------|
| pnpm declara los paquetes en `pnpm-workspace.yaml`, en `packages`. Sin esa clave, solo existe el paquete de la raíz. No lee `workspaces` del `package.json` | https://pnpm.io/workspaces y https://pnpm.io/pnpm-workspace_yaml |
| npm, yarn y bun los declaran en `workspaces` del `package.json` de la raíz | https://docs.npmjs.com/cli/using-npm/workspaces, https://yarnpkg.com/features/workspaces, https://bun.sh/docs/install/workspaces |
| pnpm, yarn y bun aceptan `workspace:*` | Las mismas páginas |
| La documentación de npm **no describe** `workspace:*`: npm enlaza el paquete local con un rango de versión normal | https://docs.npmjs.com/cli/using-npm/workspaces |
| Ninguna de las cuatro recomienda `apps/` como convención. Usan `packages/` en sus ejemplos | Las mismas páginas |

Lo de `apps/` y `packages/` es, entonces, criterio de esta guía y una costumbre
extendida, no una regla de las herramientas.
