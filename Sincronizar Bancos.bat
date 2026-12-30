@echo off
title Sincronizar bancos do Gestor
choice /c SC /n /t 5 /d S /m "S = sincronizar (automatico em 5 segundos)   C = configurar os bancos: "
if errorlevel 2 (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0sincronizar-bancos.ps1" -Configurar
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0sincronizar-bancos.ps1"
)
echo.
pause
