@echo off
setlocal
set "SERVICE=%LOCALAPPDATA%\TharisDoom\automation-service"
set "ENTRY=%SERVICE%\docs\governance\orchestration\automation\auto-service.mjs"
if not exist "%ENTRY%" exit /b 1
start "Tharis Codex Bridge" /min node.exe "%ENTRY%" --watch
exit /b 0
