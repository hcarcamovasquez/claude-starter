# claude-starter

Un arnés de trabajo para [Claude Code](https://code.claude.com/docs/en/overview).
Ayuda a construir cualquier tipo de aplicación con calidad, tanto a personas sin
conocimientos técnicos como a expertos: acompaña paso a paso, explica en simple y
pone protecciones para que no se pierda trabajo, no se publique por error y no se
expongan contraseñas.

Está en español y no depende de ninguna tecnología: sirve para cualquier lenguaje,
herramienta o sistema operativo.

## Cómo se arma

Es un catálogo de plugins que se instalan por separado, en tres grupos:

| Grupo | Qué es | ¿Hace falta? |
|-------|--------|--------------|
| El arnés | `starter`: guía el trabajo y lo protege | Sí, es la base de todo lo demás |
| Las guías | Lo que conviene saber para un tipo de trabajo o una herramienta: usar git, diseñar un sitio, ordenar su código, aparecer en buscadores, construir sobre Cloudflare, ordenar un monorepo | Solo las de lo que vas a construir |
| Los complementos | Cambian lo que se ve y se oye en Claude Code | A gusto |

**Una guía instalada no es una recomendación.** Tener la guía de una herramienta no
hace que Claude te la proponga: la guía se usa cuando tu proyecto ya usa esa
herramienta o cuando tú la elegiste. Al comparar opciones, las que tienen guía
compiten igual que las demás.

## Elige según lo que vas a hacer

Todas las líneas se escriben dentro de Claude Code, una por plugin.

### Estoy empezando, o quiero probar una idea

Solo el arnés. Sirve para un proyecto nuevo y para uno que ya existe.

```
/plugin install starter --marketplace hcarcamovasquez/claude-starter
```

### Quiero trabajar ordenado, solo o en equipo

El arnés y la guía de git: cada cambio en su propia rama y revisado antes de llegar
a producción. La guía enseña los conceptos desde cero.

```
/plugin install starter --marketplace hcarcamovasquez/claude-starter
/plugin install git-guide --marketplace hcarcamovasquez/claude-starter
```

### Voy a construir un sitio web

El arnés, la guía de git y las tres guías web: un estilo propio que no parezca
genérico, el código ordenado desde el principio y el sitio preparado para
buscadores.

```
/plugin install starter --marketplace hcarcamovasquez/claude-starter
/plugin install git-guide --marketplace hcarcamovasquez/claude-starter
/plugin install design-guide --marketplace hcarcamovasquez/claude-starter
/plugin install web-structure --marketplace hcarcamovasquez/claude-starter
/plugin install seo-guide --marketplace hcarcamovasquez/claude-starter
```

### Mi proyecto usa Cloudflare, o ya lo elegí

Se suma a cualquiera de los anteriores. No hace que Claude te proponga Cloudflare:
sirve cuando ya es tu elección.

```
/plugin install cloudflare-guide --marketplace hcarcamovasquez/claude-starter
```

### Voy a tener varias aplicaciones en un mismo repositorio

Se suma a cualquiera de los anteriores, cuando ya trabajas así o lo elegiste.

```
/plugin install monorepo-guide --marketplace hcarcamovasquez/claude-starter
```

### Además, a gusto

Los complementos no cambian cómo se trabaja, solo la experiencia. Se suman a
cualquiera de los anteriores.

```
/plugin install usage-band --marketplace hcarcamovasquez/claude-starter
/plugin install harness-commands --marketplace hcarcamovasquez/claude-starter
/plugin install work-sounds --marketplace hcarcamovasquez/claude-starter
/plugin install working-words --marketplace hcarcamovasquez/claude-starter
```

## Los plugins

| Plugin | Grupo | Qué es |
|--------|-------|--------|
| [`starter`](plugins/starter) | Arnés | Crea o adopta un proyecto, guía cada cambio y lo protege |
| [`git-guide`](plugins/git-guide) | Guía | Usar git y GitHub, con una rama por cambio |
| [`design-guide`](plugins/design-guide) | Guía | Un estilo propio para el sitio, escrito y comprobado |
| [`web-structure`](plugins/web-structure) | Guía | El código de un sitio ordenado desde el principio |
| [`seo-guide`](plugins/seo-guide) | Guía | El sitio preparado para buscadores |
| [`cloudflare-guide`](plugins/cloudflare-guide) | Guía | Construir sobre Cloudflare: qué pieza usar, datos, costos y publicación |
| [`monorepo-guide`](plugins/monorepo-guide) | Guía | Ordenar varias aplicaciones y paquetes en un mismo repositorio |
| [`usage-band`](plugins/usage-band) | Complemento | Una franja con el modelo, el contexto y la cuota que quedan |
| [`harness-commands`](plugins/harness-commands) | Complemento | Comandos cortos para ver incidencias, protecciones y comprobaciones |
| [`work-sounds`](plugins/work-sounds) | Complemento | Un sonido al terminar un trabajo largo y al quedar esperando |
| [`working-words`](plugins/working-words) | Complemento | Expresiones chilenas mientras Claude trabaja |

Cada nombre lleva a su propia página, con el detalle. Vienen más guías en camino.

## Empezar

Abre Claude Code en la carpeta de tu proyecto, o en una carpeta vacía, y pide lo
que necesitas con tus palabras:

| Si quieres... | Di algo como... |
|---------------|-----------------|
| Configurar el arnés a tu gusto | "configura el arnés" |
| Pensar una idea antes de que exista un proyecto | "tengo una idea, ayúdame a pensarla" |
| Empezar un proyecto desde cero | "quiero crear un proyecto nuevo" |
| Usar el arnés en un proyecto que ya existe | "adopta este proyecto" |
| Hacer un cambio | "quiero agregar..." o "arregla..." |
| Pedir ayuda cuando algo no funciona | "ayuda, algo no funciona" |

Todo lo que hace el arnés, sus protecciones y cómo se comporta está en
[la página de `starter`](plugins/starter).

## Requisitos

- Claude Code, versión 2.1.275 o posterior.
- Node.js, para las protecciones del arnés.

¿No tienes Claude Code? Esta línea lo instala y, si quieres, crea ambientes:
configuraciones separadas de Claude Code para distintas empresas o proyectos. Va en
la terminal de macOS, Linux o WSL; la de Windows está en [`scripts/`](scripts).

```
curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh
```

Al terminar ofrece quedarse en tu equipo como el comando `starter-envs`:

| Para... | Escribe |
|---------|---------|
| Crear un ambiente | `starter-envs --new empresa-a` |
| Ver los que tienes | `starter-envs --list` |
| Cambiar el comando con que se abre | `starter-envs --rename empresa-a --command ea` |
| Quitar uno | `starter-envs --remove empresa-a` |
| Ver todas las opciones | `starter-envs --help` |

## Actualizar

Los plugins no se actualizan solos. Para traer lo último, en la terminal, una vez
por cada plugin instalado:

```
claude plugin marketplace update claude-starter
claude plugin update starter@claude-starter
```

## Estado

Es un proyecto en construcción, hecho y probado por una persona, en macOS.

Sin probar todavía:

- Todo lo de Windows.
- Guardar secretos en el llavero del sistema.
- De la guía de git: `gather`, `release`, `learn`, `rescue` y lo que usa GitHub.
- `adopt-project` de principio a fin, y `browser-task` en un sitio ajeno.

## Participar

- ¿Algo falla o tienes una idea? Abre una
  [incidencia](https://github.com/hcarcamovasquez/claude-starter/issues/new/choose).
- ¿Quieres proponer un cambio? Lee [cómo contribuir](CONTRIBUTING.md).
- ¿Encontraste un problema de seguridad? Sigue [SECURITY.md](SECURITY.md).
- Todos los espacios del proyecto siguen el [código de conducta](CODE_OF_CONDUCT.md).

## Apoyar el proyecto

Hecho por Humberto Cárcamo ([@hcarcamovasquez](https://github.com/hcarcamovasquez)),
en su tiempo libre. Es gratis y lo seguirá siendo.

Si te ahorró tiempo o te ayudó a construir algo, puedes invitarme un café. Cada uno
ayuda a seguir probando, corrigiendo y sumando guías.

<table>
  <tr>
    <td align="center">
      <a href="https://buymeacoffee.com/hcarcamovasquez">
        <img src=".github/assets/buymeacoffee-qr.png" alt="Código QR para invitar un café a Humberto Cárcamo" width="160">
      </a>
    </td>
    <td>
      <strong><a href="https://buymeacoffee.com/hcarcamovasquez">Invítame un café</a></strong><br>
      buymeacoffee.com/hcarcamovasquez<br><br>
      Escanea el código con el teléfono o abre el enlace.
    </td>
  </tr>
</table>

Otras formas de apoyar que no cuestan nada: darle una estrella al repositorio,
contar qué te falló o qué fue confuso, y compartirlo con alguien a quien le sirva.

## Por dentro

El diseño está en [`docs/design/`](docs/design). Las pruebas se corren con
`node --test tests/*.test.mjs`. Para cargar los plugins desde una copia local:
`claude --plugin-dir ruta/a/claude-starter/plugins`.
Los textos van en español y sin emojis; los nombres de archivos y carpetas, en
inglés.

Licencia [MIT](LICENSE).
