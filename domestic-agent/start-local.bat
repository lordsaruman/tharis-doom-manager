@echo off
setlocal
set "A=D:\TharisDoom\Agente"
where node >nul 2>&1 || exit /b 1
for %%F in (supervisor.js agent-v2-single.js diagnostics-v2-windows.js maintenance.js operations.js) do (
 if not exist "%A%\%%F" exit /b 1
 node --check "%A%\%%F" || exit /b 1
)
echo Antes de iniciar, encerre as instancias antigas do supervisor, sincronizador e diagnostico.
choice /C SN /M "Confirma que os processos antigos foram encerrados"
if errorlevel 2 exit /b 0
start "Tharis Doom - Supervisor" /min cmd /k node "%A%\supervisor.js"
start "Tharis Doom - Sincronizador" /min cmd /k node "%A%\agent-v2-single.js"
node "%A%\diagnostics-v2-windows.js"
