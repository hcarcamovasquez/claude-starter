# Instalar Claude Code y trabajar con ambientes

Hay un script que revisa si Claude Code está instalado, ofrece
instalarlo con su instalador oficial y ofrece crear un ambiente.

Un ambiente es una configuración completa y separada de Claude Code: sus propios
ajustes, plugins, historial, memoria e inicio de sesión. Sirve para trabajar con
distintas empresas o proyectos sin que se mezclen, con la misma cuenta o con otra.
Cada ambiente tiene su propio comando, con el nombre que elijas.

No hace falta descargar el repositorio. Hay dos formas, y las dos hacen lo mismo.

## Ejecutarlo directo

Copia la línea de tu sistema en la terminal y el script pregunta paso a paso.

**macOS, Linux y WSL**

```
curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh
```

**Windows, en PowerShell o en CMD**

```
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.ps1 | iex"
```

## Descargarlo y abrirlo

| Sistema | Archivo | Cómo se abre |
|---------|---------|--------------|
| Windows | [install.cmd](https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.cmd) | Con doble clic. Sirve solo: descarga lo que le falta |
| macOS, Linux y WSL | [install.sh](https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh) | En la terminal: `sh ~/Downloads/install.sh` |

Para descargar, haz clic derecho sobre el enlace y elige "Guardar enlace como". Con
un clic normal el navegador muestra el archivo en vez de guardarlo, lo que sirve
para leerlo antes. Windows puede mostrar un aviso al abrir un archivo descargado
de internet.

## Dejarlo instalado en el equipo

Al terminar, el script ofrece quedarse en tu equipo como el comando `starter-envs`.
Así, la próxima vez no hay que descargar nada:

```
starter-envs                                   # pregunta paso a paso
starter-envs --new empresa-a                   # crea el ambiente
starter-envs --new empresa-a --command NOMBRE  # con el comando que elijas
starter-envs --list                            # muestra los ambientes
starter-envs --rename empresa-a --command ea   # cambia el comando con que se abre
starter-envs --remove empresa-a                # lo quita, con confirmación
starter-envs --install                         # lo actualiza a la última versión
starter-envs --uninstall                       # quita el comando; los ambientes quedan
starter-envs --help                            # muestra todas las opciones
```

En Windows las opciones se escriben `-New`, `-Command`, `-List`, `-Rename`,
`-Remove`, `-Install`, `-Uninstall` y `-Help`.

## Quitar un ambiente

```
starter-envs --remove empresa-a
```

El script pregunta dos cosas por separado:

1. Si quita el comando del ambiente. Con eso solo, la carpeta con la sesión, los
   ajustes, los plugins y el historial se conserva, y el ambiente se puede volver a
   crear con el mismo nombre.
2. Si borra también esa carpeta. Para eso hay que escribir el nombre del ambiente
   completo; con la respuesta vacía, se conserva. Borrarla no se puede deshacer.

Solo quita ambientes creados por este script.

## El nombre del ambiente y su comando

Cada ambiente tiene dos nombres:

| Qué | Ejemplo | Para qué |
|-----|---------|----------|
| El nombre del ambiente | `empresa-a` | Lo identifica. Su configuración queda en la carpeta `.claude-empresa-a` de tu carpeta personal |
| Su comando | `claude-empresa-a` | Lo que escribes en la terminal para abrir Claude Code en ese ambiente |

Si no dices nada, el comando es `claude-` seguido del nombre. Para elegir otro más
corto o más fácil de recordar, se usa `--command`:

```
starter-envs --new empresa-a                 # se abre con: claude-empresa-a
starter-envs --new empresa-a --command ea    # se abre con: ea
```

Para cambiar el comando de un ambiente que ya existe:

```
starter-envs --rename empresa-a --command ea
```

Solo cambia cómo se abre: la sesión, los ajustes y el historial del ambiente quedan
igual. El comando anterior deja de existir.

En el modo paso a paso, el script pregunta las dos cosas: primero el nombre y
después el comando. El comando no puede ser `claude`, que es el de tu configuración
de siempre, ni `starter-envs`.

Antes de instalar o quitar algo, el script siempre pregunta.

## Sin preguntas, en una línea

Las mismas opciones sirven al ejecutarlo directo:

```
curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh -s -- --new empresa-a
curl -fsSL https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.sh | sh -s -- --install
```

```
powershell -NoProfile -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((irm https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.ps1))) -New empresa-a"
```

## Estado

Probado en macOS. En Windows está escrito y sin probar: los scripts `install.ps1` e
`install.cmd`, ejecutarlos sin descargar el repositorio y el comando `starter-envs`.
