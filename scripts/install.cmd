@echo off
rem Instala Claude Code si falta y crea ambientes aislados. Para la consola de Windows (CMD).
rem
rem Uso:
rem   install.cmd                  pregunta paso a paso
rem   install.cmd -New NOMBRE      crea el ambiente NOMBRE
rem   install.cmd -New NOMBRE -Command COMANDO
rem                                crea el ambiente y lo abre con COMANDO
rem   install.cmd -List            muestra los ambientes creados
rem   install.cmd -Remove NOMBRE   quita el ambiente NOMBRE
rem   install.cmd -Rename NOMBRE -Command COMANDO
rem                                cambia el comando con que se abre el ambiente
rem   install.cmd -Install         deja el script en el equipo, como el comando starter-envs
rem   install.cmd -Uninstall       quita el comando starter-envs
rem   install.cmd -Help            muestra la ayuda
rem
rem Este archivo solo abre install.ps1, que hace el trabajo. Si install.ps1 esta en
rem la misma carpeta, usa ese. Si no, lo descarga, asi que este archivo sirve solo.
rem Usa PowerShell, que viene con Windows: no hay que instalar nada.

set "SELF_URL=https://raw.githubusercontent.com/hcarcamovasquez/claude-starter/main/scripts/install.ps1"

if exist "%~dp0install.ps1" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" %*
) else (
  echo Descargando el script desde %SELF_URL%
  powershell -NoProfile -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((Invoke-RestMethod -Uri $env:SELF_URL))) %*"
)
set "RESULT=%ERRORLEVEL%"

rem Si se abrio con doble clic, la ventana espera antes de cerrarse.
if "%~1"=="" pause
exit /b %RESULT%
