# Ejecuta un comando con los secretos de un archivo cargados, sin mostrarlos.
# Respaldo para Windows cuando no hay Node.js. No necesita instalar nada.
# Si el valor de un secreto aparece en la salida, se reemplaza por ***.
#
# Uso:
#   with-secrets.ps1 [-File archivo] comando [argumentos]
#   with-secrets.ps1 [-File archivo] -List      muestra los nombres (nunca los valores)
# El archivo por defecto es .env

param(
  [string]$File = ".env",
  [switch]$List,
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$Command
)

$names = @()
$values = @()

if (Test-Path -LiteralPath $File) {
  foreach ($raw in Get-Content -LiteralPath $File) {
    $line = $raw.Trim()
    if ($line -eq "" -or $line.StartsWith("#")) { continue }
    if ($line.StartsWith("export ")) { $line = $line.Substring(7) }
    $at = $line.IndexOf("=")
    if ($at -lt 1) { continue }
    $key = $line.Substring(0, $at).Trim()
    if ($key -notmatch '^[A-Za-z_][A-Za-z0-9_]*$') { continue }
    $value = $line.Substring($at + 1).Trim()
    if ($value.Length -ge 2 -and (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'")))) {
      $value = $value.Substring(1, $value.Length - 2)
    }
    $names += $key
    if ($value -ne "") {
      Set-Item -Path "Env:$key" -Value $value
      if ($value.Length -ge 4) { $values += $value }
    }
  }
}

if ($List) {
  if ($names.Count -eq 0) { Write-Output "Este proyecto no tiene secretos registrados." }
  else { $names | ForEach-Object { Write-Output $_ } }
  exit 0
}

if (-not $Command -or $Command.Count -eq 0) {
  Write-Error "Uso: with-secrets.ps1 [-File archivo] (-List | comando)"
  exit 2
}

$program = $Command[0]
$arguments = @()
if ($Command.Count -gt 1) { $arguments = $Command[1..($Command.Count - 1)] }

# Los valores más largos se tapan primero.
$values = $values | Sort-Object -Property Length -Descending

& $program @arguments 2>&1 | ForEach-Object {
  $text = "$_"
  foreach ($value in $values) { $text = $text.Replace($value, "***") }
  Write-Output $text
}

exit $LASTEXITCODE
