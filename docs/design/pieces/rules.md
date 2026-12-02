# Pieza: `rules`

Decidida y construida el 2026-12-02. Es el lugar único para ver y ajustar las reglas
y protecciones de un proyecto. Aplica el principio "toda regla tiene un mecanismo"
(ver `../cross-cutting-rules.md`).

## Por qué es una skill aparte

`setup` trata de cómo trabaja el asistente con la persona (explicación, autonomía,
idioma). `rules` trata de qué reglas tiene el proyecto. Mezclarlas volvía confusa a
`setup`. Desde `setup` se llega a `rules` con la opción "Reglas y protecciones", y
también basta pedirlo con palabras propias.

## Qué hace

- **Ver las reglas:** qué hay, cómo se hace cumplir cada una y en qué nivel.
- **Agregar una regla:** elige el mecanismo más fuerte que sirva (permiso,
  protección, comprobación) y, solo si nada sirve, la anota como orientación.
- **Cambiar una protección:** bloquea, pregunta o deja pasar. Si baja, explica
  antes el riesgo y el beneficio.
- **Liberar o proteger un archivo:** que cambiarlo pida confirmación o no.

## Niveles

| Qué | Proyecto | Local |
|-----|----------|-------|
| Permisos | `.claude/settings.json` | `.claude/settings.local.json` |
| Protecciones y comprobaciones | `.claude/starter-guard.json` | `.claude/starter-guard.local.json` |
| Registro | `docs/rules.md` | No se registra |

- El nivel Local se aplica encima del nivel Proyecto: en el nivel de cada regla
  gana lo local; las listas se suman.
- Sirve para que una persona relaje algo solo para sí misma sin debilitar lo que
  comparte el equipo.
- Cambiar cualquiera de los dos archivos de protecciones pide confirmación.

## Liberar archivos

`unprotectedFiles` saca un archivo de los que vienen protegidos. Antes era todo o
nada: la regla completa o ninguna.

## Lo que no se puede apagar

Borrar todo el equipo o la carpeta personal se bloquea siempre.

## Primera prueba real

2026-12-02. La skill se activó sola al pedir "quiero ver las reglas". Separó
protecciones, permisos y orientaciones, detectó que al proyecto le faltaba
`docs/rules.md` y que sus reglas en `CLAUDE.md` no tenían mecanismo. Al pedir
"que publicar quede bloqueado solo para mí" creó el archivo del nivel Local con una
sola clave, el arnés pidió confirmación y la skill agregó el archivo a la lista de
ignorados de git.
