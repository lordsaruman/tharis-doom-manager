@echo off
setlocal
set "ROOT=%~dp0..\..\..\.."
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "ENTRY=%~dp0auto-service.mjs"
set "PILOT=%~dp0dev-pilot-runner.mjs"
if not exist "%ENTRY%" exit /b 1
if not exist "%PILOT%" exit /b 1
where git.exe >nul 2>&1 || exit /b 1
where gh.exe >nul 2>&1 || exit /b 1
where node.exe >nul 2>&1 || exit /b 1
where codex.cmd >nul 2>&1 || exit /b 1
for /f "delims=" %%B in ('git -C "%ROOT%" branch --show-current') do set "BRANCH=%%B"
if not "%BRANCH%"=="governance/automation-service-v1" exit /b 1
for /f "delims=" %%S in ('git -C "%ROOT%" status --porcelain') do set "DIRTY=1"
if defined DIRTY exit /b 1
gh auth status >nul 2>&1 || exit /b 1
codex.cmd login status >nul 2>&1 || exit /b 1
node.exe --check "%ENTRY%" >nul 2>&1 || exit /b 1
node.exe --check "%PILOT%" >nul 2>&1 || exit /b 1
if not exist "%STARTUP%" exit /b 1
copy /Y "%~dp0start-bridge.cmd" "%STARTUP%\TharisCodexBridge.cmd" >nul || exit /b 1
call "%STARTUP%\TharisCodexBridge.cmd"
if errorlevel 1 exit /b 1
echo THARIS_BRIDGE_INSTALLED_ONE_TIME
echo Checks and results will be stored in GitHub. Do not copy commands between apps.
exit /b 0
