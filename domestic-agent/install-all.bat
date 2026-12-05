@echo off
setlocal
set "A=D:\TharisDoom\Agente"
if not exist "%A%\agent-v2.js" goto fail
call :get 200246e4bb2130457726e1c77632019a272c598e install-local-tools.bat || goto fail
call :get 5103c07efd13575dd00f5bf49dcbe87b22687104 start-local.bat || goto fail
call :get 72818c479972337fb486405fee61c0f0accf3337 create-shortcuts.bat || goto fail
call "%A%\install-local-tools.bat" || goto fail
call "%A%\create-shortcuts.bat" || goto fail
echo Instalacao concluida. Os processos atuais continuam ativos.
exit /b 0
:get
curl.exe -fL "https://raw.githubusercontent.com/lordsaruman/tharis-doom-manager/%~1/domestic-agent/%~2" -o "%A%\%~2.download" || exit /b 1
if exist "%A%\%~2" (
 fc /b "%A%\%~2" "%A%\%~2.download" >nul || exit /b 1
 exit /b 0
)
move "%A%\%~2.download" "%A%\%~2" >nul || exit /b 1
exit /b 0
:fail
echo Instalacao incompleta. Nenhum processo foi encerrado.
exit /b 1
