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
rem
rem Este archivo solo abre install.ps1, que hace el trabajo. Usa PowerShell, que
rem viene con Windows: no hay que instalar nada.

if not exist "%~dp0install.ps1" (
  echo Falta el archivo install.ps1. Debe estar en la misma carpeta que install.cmd.
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" %*
set "RESULT=%ERRORLEVEL%"

rem Si se abrio con doble clic, la ventana espera antes de cerrarse.
if "%~1"=="" pause
exit /b %RESULT%
