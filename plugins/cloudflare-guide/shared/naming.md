# Nombres ordenados

Criterio de uso. Es la misma idea que se usa en otros proveedores de nube: que el
nombre de cada cosa diga de qué proyecto es, qué es y de qué ambiente.

## La convención

```
proyecto-qué-ambiente
```

| Parte | Qué es | Ejemplo |
|-------|--------|---------|
| proyecto | Un nombre corto que identifique el proyecto | `tk` |
| qué | Lo que es o para qué sirve, en una o dos palabras | `api`, `files`, `db`, `cache` |
| ambiente | A qué ambiente pertenece | `main`, `qa`, `stage`, `dev` |

Ejemplos: `tk-api-qa`, `tk-files-main`, `tk-db-dev`.

Con eso, al mirar la cuenta se sabe de un vistazo de qué proyecto y de qué ambiente
es cada cosa, aunque haya varios proyectos mezclados.

## Reglas

- Los nombres van en inglés, en minúsculas y con guiones.
- **Cada proyecto define sus ambientes.** No hay una lista fija.
- El nombre corto del proyecto se elige una vez y no se cambia.
- Para R2, la parte del medio dice si es público o privado: `tk-public-main` y
  `tk-private-main`.

## Es una guía, no una obligación

El proyecto puede seguir la convención completa, en parte o no seguirla. Si la
adopta, se anota en `.claude/cloudflare-guide.json` y la comprobación la revisa:

```json
{ "project": "tk", "environments": ["main", "qa"] }
```

Si no se anota `project`, los nombres no se revisan. Un proyecto que ya tiene
recursos con otros nombres no se renombra por esto: renombrar un recurso con datos
es un cambio delicado, y se decide con la persona caso a caso.

## Dato oficial que conviene saber

Si un ambiente no declara su propio nombre, el Worker de ese ambiente se llama como
el general más el ambiente al final: `tk-api` en el ambiente `qa` queda `tk-api-qa`.
Calza con la convención sin escribir nada.
