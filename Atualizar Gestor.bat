@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Atualizar Gestor financeiro
cd /d "%~dp0"
set "REPO=yurikazimi135698-dot/gestor-financeiro"
set "API=https://api.github.com/repos/%REPO%/contents"
set "PROG=Gestor Financeiro.html"
set "TMPD=%TEMP%\gestor-atualizacao"

echo.
echo  ===============================================
echo     Gestor financeiro - atualizar
echo  ===============================================
echo.

where curl >nul 2>nul
if errorlevel 1 (
  echo  [!] Este Windows nao tem o "curl". Atualize o Windows e tente de novo.
  goto :fim_erro
)
if not exist "%TMPD%" mkdir "%TMPD%"
del /q "%TMPD%\versao.txt" "%TMPD%\gestor.html" >nul 2>nul

echo  Procurando versao nova...
curl -fsSL --connect-timeout 20 --max-time 60 -H "Accept: application/vnd.github.raw+json" -o "%TMPD%\versao.txt" "%API%/versao.txt"
if errorlevel 1 (
  echo  [!] Nao consegui falar com o GitHub. Confira a internet e tente de novo.
  goto :fim_erro
)
set "NOVA="
set "SHA="
for /f "usebackq tokens=1" %%a in ("%TMPD%\versao.txt") do set "NOVA=%%a"
for /f "usebackq tokens=2" %%a in ("%TMPD%\versao.txt") do set "SHA=%%a"
if not defined SHA (
  echo  [!] O GitHub respondeu algo inesperado. Nada foi alterado.
  goto :fim_erro
)

set "ATUAL=anterior"
if exist "versao.txt" for /f "usebackq tokens=1" %%a in ("versao.txt") do set "ATUAL=%%a"
set "HASH="
if exist "%PROG%" call :hash "%PROG%"
if /i "%HASH%"=="%SHA%" (
  echo  Voce ja esta na versao mais nova: %NOVA%
  copy /y "%TMPD%\versao.txt" "versao.txt" >nul
  goto :bancos
)

echo  Baixando a versao %NOVA%...
curl -fsSL --connect-timeout 20 --max-time 300 -H "Accept: application/vnd.github.raw+json" -o "%TMPD%\gestor.html" "%API%/gestor.html"
if errorlevel 1 (
  echo  [!] O download falhou. Nada foi alterado.
  goto :fim_erro
)
set "HASH="
call :hash "%TMPD%\gestor.html"
if /i not "%HASH%"=="%SHA%" (
  echo  [!] O arquivo baixado nao confere. Nada foi alterado. Tente de novo em alguns minutos.
  goto :fim_erro
)

rem guarda os dados e o programa atual antes de trocar
if exist "dados-gestor.json" (
  if not exist "backups" mkdir "backups"
  copy /y "dados-gestor.json" "backups\antes-da-versao-%NOVA%.json" >nul
  if errorlevel 1 (
    echo  [!] Nao consegui copiar seus dados para "backups". Nada foi alterado.
    goto :fim_erro
  )
)
if exist "%PROG%" (
  if not exist "versoes-anteriores" mkdir "versoes-anteriores"
  copy /y "%PROG%" "versoes-anteriores\Gestor Financeiro %ATUAL%.html" >nul
  if errorlevel 1 (
    echo  [!] Nao consegui guardar a versao atual. Nada foi alterado.
    goto :fim_erro
  )
)
copy /y "%TMPD%\gestor.html" "%PROG%" >nul
if errorlevel 1 (
  echo  [!] Nao consegui trocar o programa. Feche o Gestor no navegador e tente de novo.
  goto :fim_erro
)
copy /y "%TMPD%\versao.txt" "versao.txt" >nul
echo.
echo  Pronto! Versao %NOVA% instalada. Seus dados continuam iguais.
echo  Se o Gestor ja estava aberto, feche aquela aba.

rem quem usa a conexao com os bancos recebe tambem o sincronizador novo
:bancos
if not exist "sincronizar-bancos.ps1" goto :abrir
del /q "%TMPD%\bancos.txt" "%TMPD%\bancos.ps1" >nul 2>nul
curl -fsSL --connect-timeout 20 --max-time 60 -H "Accept: application/vnd.github.raw+json" -o "%TMPD%\bancos.txt" "%API%/versao-bancos.txt"
if errorlevel 1 goto :abrir
set "SHA="
for /f "usebackq tokens=1" %%a in ("%TMPD%\bancos.txt") do set "SHA=%%a"
set "HASH="
call :hash "sincronizar-bancos.ps1"
if /i "%HASH%"=="%SHA%" goto :abrir
curl -fsSL --connect-timeout 20 --max-time 60 -H "Accept: application/vnd.github.raw+json" -o "%TMPD%\bancos.ps1" "%API%/sincronizar-bancos.ps1"
if errorlevel 1 goto :abrir
set "HASH="
call :hash "%TMPD%\bancos.ps1"
if /i not "%HASH%"=="%SHA%" goto :abrir
copy /y "%TMPD%\bancos.ps1" "sincronizar-bancos.ps1" >nul
if not errorlevel 1 echo  O sincronizador dos bancos tambem foi atualizado.

:abrir
echo.
start "" "%PROG%"
timeout /t 6 >nul 2>nul
exit /b 0

:fim_erro
echo.
pause
exit /b 1

:hash
for /f "skip=1 delims=" %%h in ('certutil -hashfile "%~1" SHA256') do if not defined HASH set "HASH=%%h"
if defined HASH set "HASH=%HASH: =%"
exit /b 0
