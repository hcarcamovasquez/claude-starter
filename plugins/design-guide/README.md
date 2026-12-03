# design-guide

Guía de diseño web para Claude Code. Ayuda a decidir un estilo propio antes de
construir, lo deja escrito y comprueba que el sitio lo respete, para que no se vea
genérico ni hecho por IA.

## Qué trae

| Skill | Para qué |
|-------|----------|
| `define` | Definir el estilo: para quién es, referencias o direcciones propuestas, y dejarlo escrito |
| `build` | Construir o cambiar páginas respetando el estilo decidido |
| `review` | Mirar el sitio de verdad, en teléfono y computador, y compararlo con el estilo |
| `learn` | Entender un concepto de diseño con ejemplos del propio sitio |

## Cómo funciona

- El estilo se decide antes de escribir código. La persona trae referencias, o la
  guía propone dos o tres direcciones distintas con páginas de ejemplo.
- La decisión queda en `docs/design/style.md`, con su porqué, y en
  `.claude/design-guide.json`, para el programa.
- Los colores y las letras se definen una vez y se usan por su nombre.

## La comprobación

```
node scripts/style-check.mjs [carpeta-del-proyecto]
```

Revisa tres cosas: el contraste de cada combinación de texto y fondo, según la
fórmula de las pautas de accesibilidad web (WCAG 2.2); los colores escritos a mano
que no son de la paleta; y las letras que no son las elegidas. Necesita Node.js.

No revisa si el diseño es bueno. La jerarquía, los textos y si se ve genérico se
revisan mirando el sitio, con la skill `review`.

## Instalar

```
/plugin install design-guide --marketplace hcarcamovasquez/claude-starter
```

## Con el arnés `starter`

Funciona sin él. Si el proyecto lo usa, la comprobación de estilo se puede
registrar para que corra antes de cada punto de guardado.

## Límites

- Es para sitios web. No cubre aplicaciones de teléfono ni de escritorio.
- La lista de muletillas y los patrones de calidad vienen de las guías de
  Anthropic sobre los defectos de su propio modelo, de artículos de profesionales,
  de un estudio de plantillas y de observaciones de oficio. Las fuentes y lo firme
  que es cada una están en `shared/sources.md`. No son una norma.
- Las medidas de accesibilidad son las básicas, no una auditoría completa.
