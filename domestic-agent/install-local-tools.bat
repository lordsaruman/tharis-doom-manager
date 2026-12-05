@echo off
setlocal
set "ROOT=D:\TharisDoom"
set "A=%ROOT%\Agente"
where node >nul 2>&1 || goto fail
if not exist "%ROOT%\Servidor\server.js" goto fail
if not exist "%ROOT%\Dados\tharis-doom.db" goto fail
if not exist "%A%\agent-v2.js" goto fail
call :get 89f69789ee4671cb3a8db5d8b410f9afdd7d6f62 diagnostics-v2.js || goto fail
call :get a80a68933351b3f1a24f73708a4f039ab5d250e7 operations.js || goto fail
call :get a7797de1cbebb13107dd1a9d0fa52b4249b61b12 maintenance.js || goto fail
if not exist "%A%\supervisor.js" goto fail
node --check "%A%\supervisor.js" || goto fail
echo Componentes preparados. Nenhum processo existente foi encerrado.
echo Manutencao: node "%A%\maintenance.js"
echo Diagnostico V2: node "%A%\diagnostics-v2.js"
exit /b 0
:get
if exist "%A%\%~2" (
 node --check "%A%\%~2"
 exit /b
)
curl.exe -fL "https://raw.githubusercontent.com/lordsaruman/tharis-doom-manager/%~1/domestic-agent/%~2" -o "%A%\%~2.download" || exit /b 1
copy /Y "%A%\%~2.download" "%A%\%~2.check.js" >nul || exit /b 1
node --check "%A%\%~2.check.js" || exit /b 1
move /Y "%A%\%~2.check.js" "%A%\%~2" >nul || exit /b 1
exit /b 0
:fail
echo Instalacao incompleta. Processos existentes preservados.
exit /b 1
