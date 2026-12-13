@echo off
setlocal
cd /d "%~dp0"
set "ROOMIE_HOME=%LOCALAPPDATA%\RoomieDev"
set "PATH=%ROOMIE_HOME%\runtime\node_modules\node-win-x64\bin;%PATH%"
node backend\scripts\local.cjs
if errorlevel 1 pause
