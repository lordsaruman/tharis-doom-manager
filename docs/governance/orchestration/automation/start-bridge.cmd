@echo off
setlocal
set "SERVICE=%LOCALAPPDATA%\TharisDoom\automation-service"
set "MANAGER=%SERVICE%\docs\governance\orchestration\automation\service-manager.mjs"
set "LOG=%LOCALAPPDATA%\TharisDoom\bridge-manager.log"
if not exist "%MANAGER%" exit /b 1
node.exe "%MANAGER%" --start >>"%LOG%" 2>&1
exit /b %errorlevel%
