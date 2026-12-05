@echo off
setlocal
set "A=D:\TharisDoom\Agente"
if not exist "%A%\start-local.bat" exit /b 1
if not exist "%A%\maintenance.js" exit /b 1
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $w=New-Object -ComObject WScript.Shell; $d=[Environment]::GetFolderPath('Desktop'); $s=$w.CreateShortcut((Join-Path $d 'Tharis Doom - Iniciar.lnk')); $s.TargetPath='D:\TharisDoom\Agente\start-local.bat'; $s.WorkingDirectory='D:\TharisDoom\Agente'; $s.Save(); $s=$w.CreateShortcut((Join-Path $d 'Tharis Doom - Manutencao.lnk')); $s.TargetPath=(Get-Command node.exe).Source; $s.Arguments='D:\TharisDoom\Agente\maintenance.js'; $s.WorkingDirectory='D:\TharisDoom\Agente'; $s.Save(); Set-Content -LiteralPath (Join-Path $d 'Tharis Doom - Gerenciador.url') -Value @('[InternetShortcut]','URL=http://127.0.0.1:8080/') -Encoding ASCII"
if errorlevel 1 exit /b 1
echo Atalhos criados.
