# web-structure

Guía de estructura para sitios web con Claude Code. Hace que no se escriba código
antes de saber con qué se construye y dónde va cada cosa, y que después no se
repita.

## Qué trae

| Skill | Para qué |
|-------|----------|
| `plan` | Antes de escribir código: entender el propósito, elegir la herramienta, definir carpetas, capas, layouts y recursos |
| `component` | Crear componentes, variantes, páginas y layouts sin repetir: una base y lo especial construido sobre ella |
| `audit` | Revisar un sitio existente y ordenarlo por partes, sin cambiar lo que hace |

## Las ideas

- **Capas separadas:** páginas, layouts, secciones, componentes de interfaz, lógica
  y datos, cada una en su carpeta. Es modelo, vista y controlador llevado a un
  sitio web.
- **Una carpeta de interfaz** con todos los componentes base, una sola vez.
- **Jerarquía de componentes:** hay un botón base, y un botón especial se
  construye sobre él, no se copia.
- **Layouts:** el marco que se repite vive en uno o varios layouts; las páginas
  solo cambian el contenido.
- **Público y privado separados.**
- **Recursos dentro del proyecto:** las letras se descargan, no se cargan desde
  una dirección externa. Qué va afuera se decide según dónde se aloja el sitio y
  cuánto cobra.

Si el propósito del proyecto todavía no está claro, la guía propone partir con
Vite, con confirmación, por ser una base simple desde la que es fácil migrar.

## La comprobación

```
node scripts/structure-check.mjs [carpeta-del-proyecto]
```

Revisa cuatro cosas: letras cargadas desde afuera, elementos base escritos a mano
fuera de la carpeta de interfaz, carpetas que importan de una capa que no les
corresponde, y componentes con el mismo nombre en dos lugares. Necesita Node.js.

No revisa todo: que una página no tenga lógica propia o que un layout esté bien
pensado se revisa leyendo, con la skill `audit`.

## Instalar

```
/plugin install web-structure --marketplace hcarcamovasquez/claude-starter
```

## Con las otras guías

Funciona sola. Se complementa con `design-guide` (cómo se ve), `seo-guide` (cómo
lo encuentran los buscadores) y el arnés `starter`, cuyos principios de código
valen también aquí.
