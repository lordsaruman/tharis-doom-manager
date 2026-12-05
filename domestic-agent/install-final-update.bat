@echo off
setlocal
set "A=D:\TharisDoom\Agente"
if not exist "%A%\diagnostics-v2-windows.js" exit /b 1
call :get b72eb5fd22c774d791ec189222fd39848be2b0a7 agent-v2-single.js || goto fail
node --check "%A%\agent-v2-single.js" || goto fail
call :get 4a0b5bc41acab2d9804fc7c634532ab7db9eb828 start-local.bat || goto fail
call :get b3760629b55bb263d8a1a8a01e9e2c92f41d79a6 setup-startup.bat || goto fail
echo Atualizacao preparada. Processos atuais preservados.
exit /b 0
:get
curl.exe -fL "https://raw.githubusercontent.com/lordsaruman/tharis-doom-manager/%~1/domestic-agent/%~2" -o "%A%\%~2.download" || exit /b 1
if exist "%A%\%~2" if not exist "%A%\%~2.pre-final" copy "%A%\%~2" "%A%\%~2.pre-final" >nul || exit /b 1
move /Y "%A%\%~2.download" "%A%\%~2" >nul || exit /b 1
exit /b 0
:fail
echo Atualizacao incompleta.
exit /b 1
