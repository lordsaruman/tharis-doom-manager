@echo off
setlocal
set "A=D:\TharisDoom\Agente"
if not exist "%A%\supervisor.js" exit /b 1
if not exist "%A%\agent-v2-single.js" exit /b 1
echo A inicializacao automatica abrira o supervisor e o sincronizador no proximo login.
choice /C SN /M "Criar atalhos de inicializacao do Windows"
if errorlevel 2 exit /b 0
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $w=New-Object -ComObject WScript.Shell; $d=[Environment]::GetFolderPath('Startup'); $n=(Get-Command node.exe).Source; foreach($f in @('supervisor','agent-v2-single')) { $s=$w.CreateShortcut((Join-Path $d ('Tharis Doom - '+$f+'.lnk'))); $s.TargetPath=$n; $s.Arguments=('D:\TharisDoom\Agente\'+$f+'.js'); $s.WorkingDirectory='D:\TharisDoom\Agente'; $s.WindowStyle=7; $s.Save() }"
if errorlevel 1 exit /b 1
echo Atalhos de inicializacao criados. Nenhum processo iniciado agora.
