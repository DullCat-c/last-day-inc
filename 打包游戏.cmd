@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where.exe node.exe >nul 2>nul
if errorlevel 1 goto node_missing
if not exist "node_modules\esbuild\package.json" call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto fail
call npm.cmd test
if errorlevel 1 goto fail
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "desktop\build.ps1"
if errorlevel 1 goto fail
echo.
echo 已完成。双击 Office.exe 或 game.html 开始游戏。
if /I not "%~1"=="--no-pause" pause
exit /b 0
:node_missing
echo 请先安装 Node.js 22 或更高版本。
:fail
echo 打包失败，请查看上方错误消息。
if /I not "%~1"=="--no-pause" pause
exit /b 1
