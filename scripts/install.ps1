# Instala Claude Code si falta y crea ambientes aislados. Para Windows.
# claude-starter: instalador
#
# Un ambiente es una configuración completa y separada de Claude Code: sus propios
# ajustes, plugins, historial, memoria e inicio de sesión. Sirve para trabajar con
# distintas empresas o proyectos sin que se mezclen, con la misma cuenta o con otra.
# Cada ambiente tiene su propio comando.
#
# Uso:
#   install.ps1                  pregunta paso a paso
#   install.ps1 -New NOMBRE      crea el ambiente NOMBRE, con el comando claude-NOMBRE
#   install.ps1 -New NOMBRE -Command COMANDO
#                                crea el ambiente NOMBRE y lo abre con COMANDO
#   install.ps1 -List            muestra los ambientes creados
#   install.ps1 -Remove NOMBRE   quita el ambiente NOMBRE
#   install.ps1 -Rename NOMBRE -Command COMANDO
#                                cambia el comando con que se abre el ambiente NOMBRE
#   install.ps1 -Install         deja este script en el equipo, como el comando starter-envs
#   install.ps1 -Uninstall       quita el comando starter-envs
#   install.ps1 -Help            muestra esta ayuda
#
# Sin descargar el repositorio, desde PowerShell o CMD:
#   powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.ps1 | iex"
# Se abre en un PowerShell aparte para que, al terminar, no cierre tu ventana.
#
# Mecanismo oficial: la variable CLAUDE_CONFIG_DIR.
# https://code.claude.com/docs/en/env-vars

param(
  [string]$New,
  [string]$Command,
  [switch]$List,
  [string]$Remove,
  [string]$Rename,
  [switch]$Install,
  [switch]$Uninstall,
  [switch]$Help
)

$ErrorActionPreference = "Stop"
$BinDir = if ($env:STARTER_BIN_DIR) { $env:STARTER_BIN_DIR } else { Join-Path $env:USERPROFILE ".local\bin" }
$Mark = "rem claude-starter: ambiente"
# Este mismo script: la marca que lo identifica, de dónde se descarga y el comando
# con que queda en el equipo.
$SelfMark = "claude-starter: instalador"
$SelfUrl = if ($env:STARTER_SELF_URL) { $env:STARTER_SELF_URL } else { "https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.ps1" }
$SelfCommand = "starter-envs"

function Fail($text) { Write-Host $text -ForegroundColor Red; exit 1 }
function Confirm-Yes($question) { return (Read-Host "$question (s/n)") -match '^(s|si|sí)$' }
function Get-ConfigDir($name) { return Join-Path $env:USERPROFILE ".claude-$name" }
function Get-CommandFile($command) { return Join-Path $BinDir "$command.cmd" }
function Test-Command($command) { return ($command -match '^[A-Za-z0-9_][A-Za-z0-9_-]{0,39}$') -and ($command -ne 'claude') -and ($command -ne $SelfCommand) }
function Find-Command($name) {
  if (-not (Test-Path -LiteralPath $BinDir)) { return $null }
  foreach ($item in Get-ChildItem -LiteralPath $BinDir -Filter "*.cmd") {
    if (Select-String -LiteralPath $item.FullName -Pattern "^$Mark $([regex]::Escape($name))$" -Quiet) { return $item.FullName }
  }
  return $null
}
function Test-Name($name) { return $name -cmatch '^[a-z0-9]([a-z0-9-]{0,28}[a-z0-9])?$' }
function Test-Ours($file) {
  return (Test-Path -LiteralPath $file) -and [bool](Select-String -LiteralPath $file -Pattern "^$Mark" -Quiet)
}

function Confirm-Claude {
  $found = Get-Command claude -ErrorAction SilentlyContinue
  if ($found) {
    Write-Host "Claude Code ya está instalado: $(& claude --version 2>$null)"
    return $true
  }
  Write-Host "Claude Code no está instalado en este equipo."
  if (-not (Confirm-Yes "¿Instalo Claude Code?")) {
    Write-Host "No se instaló nada."
    return $false
  }
  Write-Host "Descargando el instalador oficial desde https://claude.ai/install.ps1"
  Invoke-RestMethod https://claude.ai/install.ps1 | Invoke-Expression
  $env:Path = "$(Join-Path $env:USERPROFILE '.local\bin');$env:Path"
  if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
    Fail "La instalación terminó, pero no encuentro el comando claude. Abre una terminal nueva y vuelve a ejecutar este script."
  }
  Write-Host "Instalado: $(& claude --version 2>$null)"
  return $true
}

function New-Environment($name, $command) {
  if (-not (Test-Name $name)) { Fail "Nombre no válido: `"$name`". Usa minúsculas, números y guiones, por ejemplo: empresa-a" }
  if (-not $command) { $command = "claude-$name" }
  if (-not (Test-Command $command)) { Fail "Comando no válido: `"$command`". Usa letras, números y guiones, sin espacios, y que no sea `"claude`"." }
  $dir = Get-ConfigDir $name
  $file = Get-CommandFile $command

  $existing = Find-Command $name
  if ($existing) {
    Write-Host "El ambiente `"$name`" ya existe. No se cambió nada."
    Write-Host "  Comando: $([IO.Path]::GetFileNameWithoutExtension($existing))"
    Write-Host "  Configuración: $dir"
    return
  }
  if (Test-Path -LiteralPath $file) { Fail "Ya existe un archivo llamado $command en $BinDir. Elige otro comando." }
  if (Get-Command $command -ErrorAction SilentlyContinue) {
    Fail "Ya existe otro comando llamado $command en este equipo. Elige otro."
  }

  New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
  if (Test-Path -LiteralPath $dir) {
    Write-Host "La carpeta $dir ya existe: se usa tal como está."
  } else {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
  }

  $lines = @(
    "@echo off",
    "$Mark $name",
    "rem Abre Claude Code con la configuración separada de este ambiente.",
    "set `"CLAUDE_CONFIG_DIR=%USERPROFILE%\.claude-$name`"",
    "claude %*"
  )
  Set-Content -LiteralPath $file -Value $lines -Encoding Ascii

  Write-Host ""
  Write-Host "Ambiente `"$name`" creado."
  Write-Host "  Comando:        $command"
  Write-Host "  Configuración:  $dir"
  Write-Host ""
  Write-Host "Qué queda separado: los ajustes, los plugins, el historial, la memoria y el inicio de sesión."
  Write-Host "Qué se comparte: el programa Claude Code y sus actualizaciones."
  Write-Host ""
  Write-Host "La primera vez, $command te pedirá iniciar sesión. Puedes usar la misma"
  Write-Host "cuenta de siempre o una distinta: el ambiente queda aislado igual."
  Write-Host "Tu configuración de siempre (comando claude) no se tocó."
  Show-PathNotice $file
}

# Avisa si la terminal todavía no va a encontrar un comando recién creado.
function Show-PathNotice($file) {
  if (-not (($env:Path -split ';') -contains $BinDir)) {
    Write-Host ""
    Write-Host "Aviso: la carpeta $BinDir no está en tu PATH, así que la terminal todavía no"
    Write-Host "encuentra el comando. Agrégala a tu PATH o ejecuta: $file"
  }
}

function Show-Help {
  $me = if ($PSCommandPath -and ([IO.Path]::GetFileNameWithoutExtension($PSCommandPath) -eq $SelfCommand)) { $SelfCommand } else { "install.ps1" }
  Write-Host "Instala Claude Code si falta y crea ambientes: configuraciones separadas de"
  Write-Host "Claude Code, cada una con sus ajustes, plugins, historial e inicio de sesión."
  Write-Host ""
  Write-Host "Uso:"
  Write-Host "  $me                               pregunta paso a paso"
  Write-Host "  $me -New NOMBRE                   crea el ambiente; se abre con claude-NOMBRE"
  Write-Host "  $me -New NOMBRE -Command COMANDO  crea el ambiente; se abre con COMANDO"
  Write-Host "  $me -List                         muestra los ambientes creados"
  Write-Host "  $me -Rename NOMBRE -Command COMANDO  cambia el comando con que se abre un ambiente"
  Write-Host "  $me -Remove NOMBRE                quita un ambiente; pregunta antes de borrar"
  Write-Host "  $me -Install                      deja este script como el comando $SelfCommand, o lo actualiza"
  Write-Host "  $me -Uninstall                    quita el comando $SelfCommand; los ambientes quedan"
  Write-Host "  $me -Help                         muestra esta ayuda"
  Write-Host ""
  Write-Host "Ejemplo: $me -New empresa-a -Command ea"
  Write-Host "Más detalle: https://github.com/hcarcamovasquez/claude-starter/tree/main/scripts"
}

function Get-SelfScript { return Join-Path $BinDir "$SelfCommand.ps1" }
function Get-SelfWrapper { return Join-Path $BinDir "$SelfCommand.cmd" }
function Test-SelfFile($file) {
  return (Test-Path -LiteralPath $file) -and [bool](Select-String -LiteralPath $file -Pattern "^(#|rem) $SelfMark$" -Quiet)
}
function Test-SelfInstalled { return (Test-SelfFile (Get-SelfScript)) -and (Test-SelfFile (Get-SelfWrapper)) }

# Deja este script en el equipo como un comando, para usarlo después sin
# descargarlo de nuevo. Si ya estaba, lo actualiza.
function Install-Self {
  $script = Get-SelfScript
  $wrapper = Get-SelfWrapper
  foreach ($file in @($script, $wrapper)) {
    if ((Test-Path -LiteralPath $file) -and -not (Test-SelfFile $file)) {
      Fail "Ya existe un archivo llamado $([IO.Path]::GetFileName($file)) en $BinDir que no creó este script. No se cambió nada."
    }
  }
  # Si el script se ejecuta desde un archivo, se copia ese archivo. Si llegó
  # directo desde internet, se descarga.
  # Si quien se ejecuta es el propio comando instalado también se descarga:
  # copiarse a sí mismo no actualizaría nada.
  $isInstalledCopy = $PSCommandPath -and ((Split-Path -Parent $PSCommandPath) -eq $BinDir) -and ((Split-Path -Leaf $PSCommandPath) -eq "$SelfCommand.ps1")
  if ($PSCommandPath -and -not $isInstalledCopy) {
    $text = [IO.File]::ReadAllText($PSCommandPath, [Text.Encoding]::UTF8)
  } else {
    $text = [string](Invoke-RestMethod -Uri $SelfUrl)
  }
  if ($text -notmatch "(?m)^# $SelfMark\r?$") { Fail "Lo descargado no es este script. No se cambió nada." }

  New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
  # Con la marca de codificación al inicio, para que Windows lea bien los acentos.
  [IO.File]::WriteAllText($script, $text.TrimStart([char]0xFEFF), (New-Object Text.UTF8Encoding $true))
  $lines = @(
    "@echo off",
    "rem $SelfMark",
    "powershell -NoProfile -ExecutionPolicy Bypass -File `"%~dp0$SelfCommand.ps1`" %*"
  )
  Set-Content -LiteralPath $wrapper -Value $lines -Encoding Ascii

  Write-Host ""
  Write-Host "Listo: este script quedó en tu equipo como el comando $SelfCommand."
  Write-Host "  $SelfCommand                 pregunta paso a paso"
  Write-Host "  $SelfCommand -New NOMBRE     crea un ambiente"
  Write-Host "  $SelfCommand -List           muestra los ambientes"
  Write-Host "  $SelfCommand -Remove NOMBRE  quita un ambiente"
  Write-Host "  $SelfCommand -Install        lo actualiza a la última versión"
  Write-Host "  $SelfCommand -Help           muestra todas las opciones"
  Show-PathNotice $wrapper
}

function Uninstall-Self {
  if (-not (Test-SelfInstalled)) {
    Write-Host "El comando $SelfCommand no está instalado. No se cambió nada."
    return
  }
  Remove-Item -LiteralPath (Get-SelfScript) -Force
  Remove-Item -LiteralPath (Get-SelfWrapper) -Force
  Write-Host "Se quitó el comando $SelfCommand. Los ambientes creados siguen como estaban."
}

# En el modo paso a paso, ofrece dejar el script en el equipo si todavía no está.
function Show-SelfOffer {
  if (Test-SelfInstalled) { return }
  Write-Host ""
  if (Confirm-Yes "¿Dejo este instalador en tu equipo, como el comando $SelfCommand, para usarlo después?") { Install-Self }
}

# Cambia el comando con que se abre un ambiente. No toca su configuración.
function Rename-Environment($name, $command) {
  if (-not (Test-Name $name)) { Fail "Nombre no válido: `"$name`"." }
  if (-not $command) { Fail "Uso: -Rename NOMBRE -Command COMANDO" }
  if (-not (Test-Command $command)) { Fail "Comando no válido: `"$command`". Usa letras, números y guiones, sin espacios, y que no sea `"claude`"." }
  $file = Find-Command $name
  if (-not $file) { Fail "No existe un ambiente llamado `"$name`" creado por este script. Los que hay se ven con -List." }
  $old = [IO.Path]::GetFileNameWithoutExtension($file)
  if ($old -eq $command) {
    Write-Host "El ambiente `"$name`" ya se abre con $command. No se cambió nada."
    return
  }
  $target = Get-CommandFile $command
  if (Test-Path -LiteralPath $target) { Fail "Ya existe un archivo llamado $command en $BinDir. Elige otro comando." }
  if (Get-Command $command -ErrorAction SilentlyContinue) { Fail "Ya existe otro comando llamado $command en este equipo. Elige otro." }
  Move-Item -LiteralPath $file -Destination $target
  Write-Host "Listo: el ambiente `"$name`" ahora se abre con $command."
  Write-Host "El comando anterior, $old, ya no existe. La configuración del ambiente no se tocó."
  Show-PathNotice $target
}

function Show-Environments {
  $found = $false
  if (Test-Path -LiteralPath $BinDir) {
    foreach ($item in Get-ChildItem -LiteralPath $BinDir -Filter "*.cmd") {
      $line = Select-String -LiteralPath $item.FullName -Pattern "^$Mark (.+)$" | Select-Object -First 1
      if (-not $line) { continue }
      $name = $line.Matches[0].Groups[1].Value
      $dir = Get-ConfigDir $name
      $state = if (Test-Path -LiteralPath $dir) { $dir } else { "$dir (la carpeta no existe)" }
      if (-not $found) { Write-Host "Ambientes:" }
      Write-Host "  $name   comando: $($item.BaseName)   $state"
      $found = $true
    }
  }
  if (-not $found) { Write-Host "No hay ambientes creados." }
}

function Remove-Environment($name) {
  if (-not (Test-Name $name)) { Fail "Nombre no válido: `"$name`"." }
  $dir = Get-ConfigDir $name
  $file = Find-Command $name
  if (-not $file) { Fail "No existe un ambiente llamado `"$name`" creado por este script." }
  $command = [IO.Path]::GetFileNameWithoutExtension($file)

  if (-not (Confirm-Yes "¿Quito el comando $command?")) {
    Write-Host "No se cambió nada."
    return
  }
  Remove-Item -LiteralPath $file -Force
  Write-Host "Se quitó el comando $command."

  if (Test-Path -LiteralPath $dir) {
    Write-Host ""
    Write-Host "La carpeta $dir guarda la sesión, los ajustes, los plugins y el historial de"
    Write-Host "este ambiente. Borrarla no se puede deshacer."
    $typed = Read-Host "Para borrarla, escribe el nombre del ambiente ($name). Para conservarla, deja vacío"
    if ($typed -ceq $name) {
      Remove-Item -LiteralPath $dir -Recurse -Force
      Write-Host "Se borró $dir."
    } else {
      Write-Host "Se conservó $dir."
    }
  }
}

if ($Help) {
  Show-Help
} elseif ($Install) {
  Install-Self
} elseif ($Uninstall) {
  Uninstall-Self
} elseif ($List) {
  Show-Environments
} elseif ($Rename) {
  Rename-Environment $Rename $Command
} elseif ($Remove) {
  Remove-Environment $Remove
} elseif ($New) {
  if (Confirm-Claude) { New-Environment $New $Command }
} else {
  if (-not (Confirm-Claude)) { exit 0 }
  Write-Host ""
  Write-Host "Un ambiente es una configuración completa y separada de Claude Code: sus propios"
  Write-Host "ajustes, plugins, historial, memoria e inicio de sesión. Sirve para trabajar con"
  Write-Host "distintas empresas o proyectos sin que se mezclen, con la misma cuenta o con otra."
  Show-Environments
  Write-Host ""
  if (-not (Confirm-Yes "¿Creo un ambiente nuevo?")) {
    Write-Host "No se creó ningún ambiente."
    Show-SelfOffer
    exit 0
  }
  $name = Read-Host "Nombre del ambiente, en minúsculas y sin espacios (por ejemplo: empresa-a)"
  $command = Read-Host "Comando para abrirlo (deja vacío para usar claude-$name)"
  New-Environment $name $command
  Show-SelfOffer
}
