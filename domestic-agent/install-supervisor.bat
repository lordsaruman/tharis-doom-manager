@echo off
setlocal
set "ROOT=D:\TharisDoom"
if not exist "%ROOT%\Servidor\server.js" exit /b 1
if not exist "%ROOT%\Agente\agent-v2.js" exit /b 1
where node >nul 2>&1 || exit /b 1
curl.exe -fL "https://raw.githubusercontent.com/lordsaruman/tharis-doom-manager/8e2b93dad888fcddc77c12a6bfe807e60486dd20/domestic-agent/supervisor.js" -o "%ROOT%\Agente\supervisor.download"
if errorlevel 1 exit /b 1
copy /Y "%ROOT%\Agente\supervisor.download" "%ROOT%\Agente\supervisor.js" >nul
if errorlevel 1 exit /b 1
node --check "%ROOT%\Agente\supervisor.js"
if errorlevel 1 exit /b 1
echo Supervisor preparado. Encerre apenas a janela do servidor antigo com Ctrl+C.
pause
node "%ROOT%\Agente\supervisor.js"
